<?php
/**
 * Contact & Lead form entries: storage, admin API, privacy tools, retention and Forms settings.
 *
 * Entries are posts of a private type (bblocks_form_entry): no custom table, and WordPress' own
 * delete/export machinery works on them. They are never public, never in core REST, and every
 * admin route below requires manage_options.
 *
 * Meta per entry:
 *   _bblocks_form_id    form id (formId attribute)
 *   _bblocks_form_name  form name at submit time
 *   _bblocks_post_id    page the form was submitted from
 *   _bblocks_fields     [ name => [ label, type, value ] ]
 *   _bblocks_read       '0' | '1'
 *   _bblocks_email      every email address the visitor entered (one row each; privacy tools search it)
 *   _bblocks_mail       notification status: sent | failed | off
 *   _bblocks_ip/_bblocks_ua  only when "Store IP address" is on in Settings → Forms
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}


class BBlocksFormEntries {

	const POST_TYPE = 'bblocks_form_entry';
	const OPTION    = 'bBlocksForms';
	const CRON      = 'bblocks_forms_retention';
	const PER_PAGE  = 20;

	public function __construct() {
		add_action( 'init', [ $this, 'register' ] );
		add_action( 'init', [ __CLASS__, 'rename_old_entries' ], 5 );
		add_action( 'init', [ $this, 'schedule' ], 20 );
		add_action( self::CRON, [ __CLASS__, 'apply_retention' ] );
		add_action( 'rest_api_init', [ $this, 'routes' ] );
		add_action( 'admin_menu', [ $this, 'menu' ], 20 );
		add_action( 'admin_init', [ $this, 'privacy_policy' ] );
		add_filter( 'wp_privacy_personal_data_exporters', [ $this, 'exporters' ] );
		add_filter( 'wp_privacy_personal_data_erasers', [ $this, 'erasers' ] );
		register_deactivation_hook( B_BLOCKS_FILE, [ __CLASS__, 'deactivate' ] );
		// The unread count (admin menu bubble) is cached: any deleted entry (dashboard, privacy
		// eraser, retention, uninstall) clears it.
		add_action( 'deleted_post', fn( $id, $post = null ) => ( $post && self::POST_TYPE === $post->post_type ) ? self::flush_unread() : null, 10, 2 );
	}

	/* =================================================================
	 * Storage
	 * ================================================================= */

	/**
	 * 2.2.0 renamed the entry post type (bb_form_entry → bblocks_form_entry) and its meta keys (_bb_* → _bblocks_*).
	 * Moves entries saved under the old names, so they stay in Form Submissions and the privacy tools: once per plugin
	 * version, and each time an administrator reads the entries. A site that went back to 2.1.x for a while saved new
	 * entries under the old names after the first move.
	 *
	 * @param bool $always Look for old entries also when this version already did.
	 */
	public static function rename_old_entries( $always = false ) {
		if ( true !== $always && B_BLOCKS_VERSION === get_option( 'bblocks_form_entries_renamed' ) ) {
			return;
		}
		global $wpdb;
		$ids = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type = %s", 'bb_form_entry' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		if ( $ids ) {
			$wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->posts} SET post_type = %s WHERE post_type = %s", self::POST_TYPE, 'bb_form_entry' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			// '_bb_fields' → '_bblocks_fields': the part after '_bb_' starts at character 5.
			$wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->postmeta} pm INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id SET pm.meta_key = CONCAT( '_bblocks_', SUBSTRING( pm.meta_key, 5 ) ) WHERE p.post_type = %s AND pm.meta_key LIKE %s", self::POST_TYPE, $wpdb->esc_like( '_bb_' ) . '%' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			foreach ( $ids as $id ) {
				clean_post_cache( (int) $id );
			}
			self::flush_unread();
		}
		update_option( 'bblocks_form_entries_renamed', B_BLOCKS_VERSION, true );
	}

	public function register() {
		register_post_type( self::POST_TYPE, [
			'label'               => __( 'Form Entries', 'b-blocks' ),
			'public'              => false,
			'publicly_queryable'  => false,
			'exclude_from_search' => true,
			'show_ui'             => false,
			'show_in_rest'        => false,
			'show_in_nav_menus'   => false,
			'rewrite'             => false,
			'query_var'           => false,
			'can_export'          => false,
			'supports'            => [ 'title' ],
			// Own capability names that no role has: core screens, XML-RPC and other plugins
			// using current_user_can() never reach entries (with 'post' an Editor could read,
			// edit and delete them through XML-RPC). Our admin routes check manage_options,
			// and saving/deleting entries goes through wp_insert_post/wp_delete_post directly.
			'capability_type'     => [ 'bblocks_form_entry', 'bblocks_form_entries' ],
			// 'read' covers read_post on published entries: admins only (default would be any user).
			'capabilities'        => [ 'create_posts' => 'do_not_allow', 'read' => 'manage_options' ],
			'map_meta_cap'        => true,
		] );
	}

	public static function settings() {
		$saved = get_option( self::OPTION, [] );
		return [
			'fromName'      => (string) ( $saved['fromName'] ?? '' ),
			'fromEmail'     => (string) ( $saved['fromEmail'] ?? '' ),
			'retentionDays' => (string) ( $saved['retentionDays'] ?? '0' ),
			'storeIp'       => ! empty( $saved['storeIp'] ),
		];
	}

	/** Saves one submission. Returns the entry id, or 0. */
	public static function save( $form_id, $values, $attrs, $context ) {
		// No form name: the name of the form type (as the notification email's [form_title]).
		$form_name = '' !== ( $attrs['formName'] ?? '' ) ? $attrs['formName'] : ( [
			'newsletter' => __( 'Newsletter form', 'b-blocks' ),
			'custom'     => __( 'Custom form', 'b-blocks' ),
		][ $attrs['form']['formType'] ?? '' ] ?? __( 'Contact form', 'b-blocks' ) );
		$text      = fn( $v ) => is_array( $v ) ? implode( ', ', $v ) : (string) $v;

		// post_content holds a plain-text copy so the entries search finds values.
		$lines = [];
		foreach ( $values as $item ) {
			$lines[] = $item['label'] . ': ' . $text( $item['value'] );
		}

		$entry_id = wp_insert_post( wp_slash( [
			'post_type'    => self::POST_TYPE,
			'post_status'  => 'publish',
			'post_title'   => sanitize_text_field( $form_name ),
			'post_content' => implode( "\n", $lines ),
			'post_author'  => get_current_user_id(),
		] ), true );

		if ( is_wp_error( $entry_id ) || ! $entry_id ) {
			return 0;
		}

		$meta = [
			'_bblocks_form_id'   => $form_id,
			'_bblocks_form_name' => sanitize_text_field( $form_name ),
			'_bblocks_post_id'   => (int) ( $context['pageId'] ?: $context['postId'] ),
			'_bblocks_fields'    => $values,
			'_bblocks_read'      => '0',
			'_bblocks_mail'      => 'off',
		];
		if ( self::settings()['storeIp'] ) {
			$meta['_bblocks_ip'] = self::ip();
			$meta['_bblocks_ua'] = substr( sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ?? '' ) ), 0, 300 );
		}
		foreach ( $meta as $key => $value ) {
			add_post_meta( $entry_id, $key, wp_slash( $value ), true );
		}
		foreach ( $values as $item ) {
			if ( 'email' === $item['type'] && is_email( $item['value'] ) ) {
				add_post_meta( $entry_id, '_bblocks_email', strtolower( $item['value'] ) );
			}
		}
		self::flush_unread();

		return (int) $entry_id;
	}

	public static function set_mail_status( $entry_id, $status ) {
		update_post_meta( $entry_id, '_bblocks_mail', $status );
	}

	private static function ip() {
		$ip = filter_var( wp_unslash( $_SERVER['REMOTE_ADDR'] ?? '' ), FILTER_VALIDATE_IP );
		return $ip ? $ip : '';
	}

	/* =================================================================
	 * Retention
	 * ================================================================= */

	public function schedule() {
		$days      = (int) self::settings()['retentionDays'];
		$scheduled = wp_next_scheduled( self::CRON );
		if ( $days > 0 && ! $scheduled ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', self::CRON );
		} elseif ( $days <= 0 && $scheduled ) {
			wp_clear_scheduled_hook( self::CRON );
		}
	}

	/** Deletes entries older than the retention period, in batches. Returns how many were deleted. */
	public static function apply_retention() {
		$days = (int) self::settings()['retentionDays'];
		if ( $days <= 0 ) {
			return 0;
		}
		$deleted = 0;
		for ( $batch = 0; $batch < 10; $batch++ ) {
			$ids = get_posts( [
				'post_type'      => self::POST_TYPE,
				'post_status'    => 'any',
				'fields'         => 'ids',
				'posts_per_page' => 100,
				'date_query'     => [ [ 'column' => 'post_date_gmt', 'before' => gmdate( 'Y-m-d H:i:s', time() - $days * DAY_IN_SECONDS ) ] ],
				'no_found_rows'  => true,
			] );
			if ( ! $ids ) {
				break;
			}
			foreach ( $ids as $id ) {
				wp_delete_post( $id, true );
				$deleted++;
			}
		}
		return $deleted;
	}

	public static function deactivate() {
		wp_clear_scheduled_hook( self::CRON );
	}

	/* =================================================================
	 * Admin menu (unread count) and privacy policy text
	 * ================================================================= */

	/** Number of unread entries; cached, since the admin menu shows it on every admin page. */
	public static function unread_count() {
		$cached = get_transient( 'bblocks_form_unread' );
		if ( false !== $cached ) {
			return (int) $cached;
		}
		self::rename_old_entries( true );
		$query = new WP_Query( [
			'post_type'      => self::POST_TYPE,
			'post_status'    => 'publish',
			'fields'         => 'ids',
			'posts_per_page' => 1,
			'meta_query'     => [ [ 'key' => '_bblocks_read', 'value' => '0' ] ], // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
		] );
		set_transient( 'bblocks_form_unread', (int) $query->found_posts, HOUR_IN_SECONDS );
		return (int) $query->found_posts;
	}

	public static function flush_unread() {
		delete_transient( 'bblocks_form_unread' );
	}

	public function menu() {
		$unread = self::unread_count();
		$bubble = $unread ? ' <span class="awaiting-mod count-' . $unread . '"><span class="pending-count">' . number_format_i18n( $unread ) . '</span></span>' : '';
		// Opens the dashboard app on its Submissions route (#/entries; Layout.js highlights this item there).
		add_submenu_page( 'b-blocks', __( 'Form Submissions', 'b-blocks' ), __( 'Submissions', 'b-blocks' ) . $bubble, 'manage_options', 'b-blocks#/entries', '__return_null' );
	}

	public function privacy_policy() {
		if ( ! function_exists( 'wp_add_privacy_policy_content' ) ) {
			return;
		}
		wp_add_privacy_policy_content( 'bBlocks', wp_kses_post( wpautop( __( 'When you send a form made with bBlocks, the values you enter (for example your name, email address and message) are emailed to the site owner and may be stored on this site as a form entry. If the site owner turned it on, your IP address and browser are stored with the entry. Entries are kept until the site owner deletes them, or for the retention period set by the site owner.', 'b-blocks' ) ) ) );
	}

	/* =================================================================
	 * Privacy exporter / eraser (Tools → Export / Erase Personal Data)
	 * ================================================================= */

	public function exporters( $exporters ) {
		$exporters['b-blocks-form-entries'] = [
			'exporter_friendly_name' => __( 'bBlocks Form Entries', 'b-blocks' ),
			'callback'               => [ __CLASS__, 'export_personal_data' ],
		];
		return $exporters;
	}

	public function erasers( $erasers ) {
		$erasers['b-blocks-form-entries'] = [
			'eraser_friendly_name' => __( 'bBlocks Form Entries', 'b-blocks' ),
			'callback'             => [ __CLASS__, 'erase_personal_data' ],
		];
		return $erasers;
	}

	private static function entries_by_email( $email, $page, $per_page ) {
		return get_posts( [
			'post_type'      => self::POST_TYPE,
			'post_status'    => 'any',
			'posts_per_page' => $per_page,
			'paged'          => max( 1, (int) $page ),
			'orderby'        => 'ID',
			'order'          => 'ASC',
			'meta_query'     => [ [ 'key' => '_bblocks_email', 'value' => strtolower( trim( $email ) ) ] ], // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
		] );
	}

	public static function export_personal_data( $email, $page = 1 ) {
		$per_page = 50;
		$items    = [];
		foreach ( self::entries_by_email( $email, $page, $per_page ) as $post ) {
			$data = [
				[ 'name' => __( 'Form', 'b-blocks' ), 'value' => $post->post_title ],
				[ 'name' => __( 'Submitted', 'b-blocks' ), 'value' => get_date_from_gmt( $post->post_date_gmt, 'Y-m-d H:i' ) ],
			];
			foreach ( (array) get_post_meta( $post->ID, '_bblocks_fields', true ) as $item ) {
				$value  = is_array( $item['value'] ?? '' ) ? implode( ', ', $item['value'] ) : (string) ( $item['value'] ?? '' );
				$data[] = [ 'name' => $item['label'] ?? '', 'value' => ! empty( $item['consentText'] ) ? $value . ': ' . $item['consentText'] : $value ];
			}
			foreach ( [ '_bblocks_ip' => __( 'IP address', 'b-blocks' ), '_bblocks_ua' => __( 'Browser', 'b-blocks' ) ] as $key => $label ) {
				$value = get_post_meta( $post->ID, $key, true );
				if ( '' !== $value ) {
					$data[] = [ 'name' => $label, 'value' => $value ];
				}
			}
			$items[] = [
				'group_id'    => 'bblocks-form-entries',
				'group_label' => __( 'Form Entries', 'b-blocks' ),
				'item_id'     => 'bblocks-form-entry-' . $post->ID,
				'data'        => $data,
			];
		}
		return [ 'data' => $items, 'done' => count( $items ) < $per_page ];
	}

	public static function erase_personal_data( $email, $page = 1 ) {
		// Always page 1: the entries of the previous page are gone already.
		$posts = self::entries_by_email( $email, 1, 50 );
		foreach ( $posts as $post ) {
			wp_delete_post( $post->ID, true );
		}
		return [ 'items_removed' => count( $posts ) > 0, 'items_retained' => false, 'messages' => [], 'done' => count( $posts ) < 50 ];
	}

	/* =================================================================
	 * Admin REST routes (dashboard Entries page and Settings → Forms)
	 * ================================================================= */

	public function routes() {
		$admin = fn() => current_user_can( 'manage_options' );

		register_rest_route( 'b-blocks/v1', '/form-entries', [
			'methods'             => 'GET',
			'callback'            => [ $this, 'list_entries' ],
			'permission_callback' => $admin,
		] );
		register_rest_route( 'b-blocks/v1', '/form-entries/(?P<id>\d+)', [
			[ 'methods' => 'GET', 'callback' => [ $this, 'get_entry' ], 'permission_callback' => $admin ],
			[ 'methods' => 'POST', 'callback' => [ $this, 'update_entry' ], 'permission_callback' => $admin ],
		] );
		register_rest_route( 'b-blocks/v1', '/form-entries/delete', [
			'methods'             => 'POST',
			'callback'            => [ $this, 'delete_entries' ],
			'permission_callback' => $admin,
		] );
		register_rest_route( 'b-blocks/v1', '/form-settings', [
			[ 'methods' => 'GET', 'callback' => fn() => new WP_REST_Response( self::settings() ), 'permission_callback' => $admin ],
			[ 'methods' => 'POST', 'callback' => [ $this, 'save_settings' ], 'permission_callback' => $admin ],
		] );
	}

	private static function entry_post( $id ) {
		$post = get_post( absint( $id ) );
		return $post && self::POST_TYPE === $post->post_type ? $post : null;
	}

	/** Query arguments of the entries list (search, form and read/unread filters). */
	public static function query_args( WP_REST_Request $request ) {
		$args = [
			'post_type'   => self::POST_TYPE,
			'post_status' => 'publish',
			'orderby'     => 'date',
			'order'       => 'DESC',
			'meta_query'  => [], // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
		];
		$search = sanitize_text_field( (string) $request->get_param( 'search' ) );
		if ( '' !== $search ) {
			$args['s'] = $search;
		}
		$form = sanitize_text_field( (string) $request->get_param( 'form' ) );
		if ( '' !== $form ) {
			$args['meta_query'][] = [ 'key' => '_bblocks_form_id', 'value' => $form ];
		}
		$status = (string) $request->get_param( 'status' );
		if ( in_array( $status, [ 'read', 'unread' ], true ) ) {
			$args['meta_query'][] = [ 'key' => '_bblocks_read', 'value' => 'read' === $status ? '1' : '0' ];
		}
		return $args;
	}

	private static function summary( $post ) {
		$fields = (array) get_post_meta( $post->ID, '_bblocks_fields', true );
		$parts  = [];
		foreach ( $fields as $item ) {
			$value = is_array( $item['value'] ?? '' ) ? implode( ', ', $item['value'] ) : (string) ( $item['value'] ?? '' );
			if ( '' !== $value && in_array( $item['type'] ?? '', [ 'text', 'email', 'tel' ], true ) ) {
				$parts[] = $value;
			}
			if ( count( $parts ) >= 2 ) {
				break;
			}
		}
		return $parts ? implode( ' · ', $parts ) : wp_trim_words( $post->post_content, 12 );
	}

	private static function row( $post, $full = false ) {
		$page_id = (int) get_post_meta( $post->ID, '_bblocks_post_id', true );
		$row     = [
			'id'        => $post->ID,
			'date'      => get_date_from_gmt( $post->post_date_gmt, 'Y-m-d H:i' ),
			'formId'    => get_post_meta( $post->ID, '_bblocks_form_id', true ),
			'formName'  => $post->post_title,
			'read'      => '1' === get_post_meta( $post->ID, '_bblocks_read', true ),
			'mail'      => get_post_meta( $post->ID, '_bblocks_mail', true ),
			'summary'   => self::summary( $post ),
			'pageTitle' => $page_id ? get_the_title( $page_id ) : '',
			'pageUrl'   => $page_id ? get_permalink( $page_id ) : '',
		];
		if ( $full ) {
			$row['fields'] = [];
			foreach ( (array) get_post_meta( $post->ID, '_bblocks_fields', true ) as $name => $item ) {
				$field = [
					'label' => $item['label'] ?? '',
					'type'  => $item['type'] ?? '',
					'value' => $item['value'] ?? '',
				];
				// Consent fields: the text the visitor agreed to.
				if ( ! empty( $item['consentText'] ) ) {
					$field['consentText'] = $item['consentText'];
				}
				// Uploaded files: admin-only download links (Files.php; also after going back to free).
				if ( ! empty( $item['files'] ) && class_exists( 'BBlocksFormFiles' ) ) {
					$field['downloads'] = [];
					foreach ( array_values( (array) $item['files'] ) as $i => $file ) {
						$field['downloads'][] = [ 'name' => $file['name'] ?? '', 'size' => size_format( (int) ( $file['size'] ?? 0 ) ), 'url' => BBlocksFormFiles::download_url( $post->ID, $name, $i ) ];
					}
				}
				$row['fields'][] = $field;
			}
			$row['ip']        = get_post_meta( $post->ID, '_bblocks_ip', true );
			$row['userAgent'] = get_post_meta( $post->ID, '_bblocks_ua', true );
			$row['replyTo']   = get_post_meta( $post->ID, '_bblocks_email', true );
			$row['list']      = get_post_meta( $post->ID, '_bblocks_list', true ); // email-list outcome (Integrations.php)
			$user             = $post->post_author ? get_userdata( $post->post_author ) : null;
			$row['user']      = $user ? $user->display_name : '';
		}
		return $row;
	}

	public function list_entries( WP_REST_Request $request ) {
		self::rename_old_entries( true );

		global $wpdb;
		$args                   = self::query_args( $request );
		$args['posts_per_page'] = self::PER_PAGE;
		$args['paged']          = max( 1, absint( $request->get_param( 'page' ) ) );
		$query                  = new WP_Query( $args );

		// Every form that has entries, for the filter (newest name wins).
		$forms = [];
		$rows  = $wpdb->get_results( $wpdb->prepare( "SELECT pm.meta_value AS form_id, p.post_title AS name, COUNT(*) AS total FROM {$wpdb->postmeta} pm INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id WHERE p.post_type = %s AND p.post_status = 'publish' AND pm.meta_key = '_bblocks_form_id' GROUP BY pm.meta_value, p.post_title ORDER BY MAX(p.ID) DESC", self::POST_TYPE ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( $rows as $row ) {
			if ( ! isset( $forms[ $row->form_id ] ) ) {
				$forms[ $row->form_id ] = [ 'id' => $row->form_id, 'name' => $row->name, 'total' => 0 ];
			}
			$forms[ $row->form_id ]['total'] += (int) $row->total;
		}

		return new WP_REST_Response( [
			'items'  => array_map( fn( $post ) => self::row( $post ), $query->posts ),
			'total'  => (int) $query->found_posts,
			'pages'  => (int) $query->max_num_pages,
			'unread' => self::unread_count(),
			'forms'  => array_values( $forms ),
		] );
	}

	public function get_entry( WP_REST_Request $request ) {
		$post = self::entry_post( $request['id'] );
		if ( ! $post ) {
			return new WP_REST_Response( [ 'message' => __( 'Entry not found.', 'b-blocks' ) ], 404 );
		}
		// Opening an entry marks it read (the list can mark it unread again).
		if ( '0' !== (string) $request->get_param( 'markRead' ) ) {
			update_post_meta( $post->ID, '_bblocks_read', '1' );
			self::flush_unread();
		}
		return new WP_REST_Response( self::row( $post, true ) );
	}

	public function update_entry( WP_REST_Request $request ) {
		$post = self::entry_post( $request['id'] );
		if ( ! $post ) {
			return new WP_REST_Response( [ 'message' => __( 'Entry not found.', 'b-blocks' ) ], 404 );
		}
		if ( null !== $request->get_param( 'read' ) ) {
			update_post_meta( $post->ID, '_bblocks_read', rest_sanitize_boolean( $request->get_param( 'read' ) ) ? '1' : '0' );
			self::flush_unread();
		}
		return new WP_REST_Response( self::row( $post ) );
	}

	public function delete_entries( WP_REST_Request $request ) {
		$deleted = 0;
		foreach ( array_slice( array_map( 'absint', (array) $request->get_param( 'ids' ) ), 0, 500 ) as $id ) {
			if ( self::entry_post( $id ) && wp_delete_post( $id, true ) ) {
				$deleted++;
			}
		}
		return new WP_REST_Response( [ 'deleted' => $deleted, 'unread' => self::unread_count() ] );
	}

	public function save_settings( WP_REST_Request $request ) {
		$in        = (array) $request->get_json_params();
		$from      = sanitize_email( (string) ( $in['fromEmail'] ?? '' ) );
		$days      = (string) ( $in['retentionDays'] ?? '0' );
		$settings  = [
			'fromName'      => sanitize_text_field( str_replace( [ "\r", "\n" ], ' ', (string) ( $in['fromName'] ?? '' ) ) ),
			'fromEmail'     => is_email( $from ) ? $from : '',
			'retentionDays' => (string) min( 3650, max( 0, (int) $days ) ), // a negative number means none (absint() would make -30 into 30)
			'storeIp'       => ! empty( $in['storeIp'] ),
		];
		if ( '' !== ( $in['fromEmail'] ?? '' ) && '' === $settings['fromEmail'] ) {
			return new WP_REST_Response( [ 'message' => __( 'The From address is not a valid email address.', 'b-blocks' ) ], 400 );
		}
		update_option( self::OPTION, $settings, false );
		$this->schedule();
		return new WP_REST_Response( self::settings() );
	}
}

new BBlocksFormEntries();
