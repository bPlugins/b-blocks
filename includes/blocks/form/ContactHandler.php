<?php
/**
 * Contact & Lead forms (Form block, Contact type): REST submission.
 *
 * Login and Register keep their admin-ajax handler (FormHandler.php); nothing here touches them.
 *
 * Routes (namespace b-blocks/v1):
 *   GET  /form/token   A short-lived signed token. The page may come from a full-page cache, so a
 *                      nonce printed in the HTML cannot be relied on; the token is fetched when the
 *                      visitor first interacts with the form, and doubles as the time trap.
 *   POST /form/submit  Validates and acts on a submission.
 *
 * SECURITY: the browser sends only the form id, where the form was shown and the field values.
 * Everything else (recipients, subject, required flags, choices, rules, actions) is read from the
 * SAVED block, found server-side.
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}


class BBlocksFormContactHandler {

	const LEAD_TYPES   = [ 'contact', 'newsletter', 'custom' ];
	const FORM_BLOCK   = 'b-blocks/form-builder';
	const FIELD_BLOCK  = 'b-blocks/input-field';
	const TOKEN_MIN    = 3;     // seconds: faster submits are treated as bots
	const TOKEN_MAX    = 7200;  // seconds
	const MAX_LENGTH   = 10000; // characters per value
	const FREE_TYPES   = [ 'text', 'email', 'password', 'url', 'tel', 'number', 'textarea', 'hidden', 'select', 'radio', 'checkbox', 'consent', 'date', 'time', 'datetime', 'range' ];

	/** The one instance (Login / Register use its form lookup and field checks: Helper.php, FormHandler.php). */
	public static $instance = null;

	/** Where find_form() found the form: the post it is saved in (a synced pattern is its own post), 0 for a template or template part. */
	public $form_source = 0;

	public function __construct() {
		self::$instance = $this;
		add_action( 'rest_api_init', [ $this, 'routes' ] );
	}

	public function routes() {
		register_rest_route( 'b-blocks/v1', '/form/token', [
			'methods'             => 'GET',
			'callback'            => [ $this, 'token' ],
			'permission_callback' => '__return_true',
			'args'                => [ 'formId' => [ 'type' => 'string', 'required' => true ] ],
		] );

		register_rest_route( 'b-blocks/v1', '/form/submit', [
			'methods'             => 'POST',
			'callback'            => [ $this, 'submit' ],
			'permission_callback' => '__return_true',
		] );
	}

	/* =================================================================
	 * Token (cache-safe freshness check + time trap)
	 * ================================================================= */

	private static function clean_form_id( $id ) {
		$id = is_string( $id ) ? $id : '';
		return preg_match( '/^[A-Za-z0-9_-]{1,64}$/', $id ) ? $id : '';
	}

	private static function sign( $payload ) {
		return hash_hmac( 'sha256', $payload, wp_salt( 'nonce' ) . 'bblocks_form_token' );
	}

	public function token( WP_REST_Request $request ) {
		$form_id = self::clean_form_id( $request->get_param( 'formId' ) );
		if ( '' === $form_id ) {
			return new WP_REST_Response( [ 'success' => false ], 400 );
		}

		$payload  = $form_id . '|' . time();
		$response = new WP_REST_Response( [
			'token' => rtrim( strtr( base64_encode( $payload ), '+/', '-_' ), '=' ) . '.' . self::sign( $payload ),
			// The site's date: the browser counts "relative to today" date limits from it, like the server.
			'today' => wp_date( 'Y-m-d' ),
			// Login / Register (BForm.js) send this fresh nonce: a cached page's own nonce may have expired.
			'nonce' => wp_create_nonce( 'bblocks_form_auth' ),
		] );
		$response->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
		return $response;
	}

	/** The time-check token of a form (also used by the Login/Register guard, AuthGuard.php). */
	public static function valid_token( $token, $form_id ) {
		$form_id = self::clean_form_id( $form_id );
		return '' !== $form_id && self::token_ok( $token, $form_id );
	}

	private static function token_ok( $token, $form_id ) {
		if ( ! is_string( $token ) || false === strpos( $token, '.' ) ) {
			return false;
		}
		list( $encoded, $signature ) = explode( '.', $token, 2 );
		$payload = base64_decode( strtr( $encoded, '-_', '+/' ), true );
		if ( false === $payload || ! hash_equals( self::sign( $payload ), $signature ) ) {
			return false;
		}
		list( $token_form, $issued ) = array_pad( explode( '|', $payload, 2 ), 2, '' );
		$age = time() - (int) $issued;
		return $token_form === $form_id && $age >= self::TOKEN_MIN && $age <= self::TOKEN_MAX;
	}

	/* =================================================================
	 * Finding the saved form (post content, synced patterns, template parts)
	 * ================================================================= */

	/**
	 * Whether the form in this post may mail any address. Not one by an author who may not post unfiltered HTML (Author,
	 * Contributor; on a network, everyone but super admins and site administrators). The post's author counts: only they
	 * and users who can edit others' posts can change it. Templates need edit_theme_options.
	 * Filter: 'bblocks_form_any_recipient'.
	 */
	public static function any_recipient( $source ) {
		$author = $source ? (int) get_post_field( 'post_author', $source ) : 0;
		return (bool) apply_filters( 'bblocks_form_any_recipient', ! $source || user_can( $author, 'unfiltered_html' ) || user_can( $author, 'manage_options' ), $source );
	}

	/**
	 * Other addresses than this site's own are taken out of a form that may not mail everyone.
	 * Used by Contact & Lead forms (to, cc, bcc) and Register forms (the admin email, FormHandler.php).
	 */
	public static function limit_recipients( $email, $keys, $source ) {
		if ( self::any_recipient( $source ) ) {
			return $email;
		}

		$host  = strtolower( preg_replace( '/^www\./', '', (string) wp_parse_url( home_url(), PHP_URL_HOST ) ) );
		$admin = strtolower( (string) get_option( 'admin_email' ) );
		foreach ( $keys as $key ) {
			$email[ $key ] = implode( ',', array_filter( self::emails( $email[ $key ] ?? '' ), fn( $address ) => strtolower( $address ) === $admin || strtolower( substr( strrchr( $address, '@' ), 1 ) ) === $host ) );
		}

		return $email;
	}

	/**
	 * The saved form block with this id, searched in: the post the editor saved it in, the page it
	 * was shown on, synced patterns and template parts those reference, then every template part
	 * and template of the active theme, and the block widgets of its sidebars. The location found is
	 * cached; its content is always read fresh, so an edited form is never answered with old settings.
	 */
	public function find_form( $form_id, $candidates ) {
		$this->form_source = null; // set by the search that finds the form, innermost first
		$post_ids = array_values( array_unique( array_filter( array_map( 'absint', $candidates ) ) ) );

		// The page the form was sent from comes first: a copied page (duplicate-post plugins keep the
		// formId) must be answered with its own form, never with the other page's settings.
		foreach ( $post_ids as $post_id ) {
			$block = $this->search_location( [ 'post', $post_id ], $form_id );
			if ( $block ) {
				return $block;
			}
		}

		// Elsewhere (synced pattern found by reference above, template part, template): cached per form id
		// only (the pages sent are searched above), so the page numbers a request sends add no entries.
		$cache_key = 'bblocks_form_loc_' . md5( $form_id );
		$cached    = get_transient( $cache_key );

		if ( is_array( $cached ) ) {
			$block = $this->search_location( $cached, $form_id );
			if ( $block ) {
				return $block;
			}
		}

		$locations = [];
		foreach ( [ 'wp_template_part', 'wp_template' ] as $template_type ) {
			foreach ( get_block_templates( [], $template_type ) as $template ) {
				$locations[] = [ $template_type, $template->id ];
			}
		}

		foreach ( array_keys( $this->widgets() ) as $widget ) {
			$locations[] = [ 'widget', $widget ];
		}

		foreach ( $locations as $location ) {
			$block = $this->search_location( $location, $form_id );
			if ( $block ) {
				set_transient( $cache_key, $location, DAY_IN_SECONDS );
				return $block;
			}
		}

		return null;
	}

	private function search_location( $location, $form_id ) {
		list( $kind, $id ) = $location;
		$content = 'post' === $kind ? $this->readable_content( $id ) : ( 'widget' === $kind ? $this->widgets()[ $id ] ?? '' : $this->template_content( $id, $kind ) );
		if ( '' === $content || false === strpos( $content, $form_id ) ) {
			// Cheap pre-check; synced patterns and template parts it references are searched below.
			if ( '' === $content || ( false === strpos( $content, 'wp:block' ) && false === strpos( $content, 'wp:template-part' ) ) ) {
				return null;
			}
		}
		$visited = [];
		$block   = $this->search_blocks( parse_blocks( $content ), $form_id, $visited, 0 );
		if ( $block ) {
			$this->form_source = $this->form_source ?? ( 'post' === $kind ? (int) $id : 0 );
		}
		return $block;
	}

	private function readable_content( $post_id ) {
		$post = get_post( $post_id );
		if ( ! $post || '' === $post->post_content || 'bblocks_form_entry' === $post->post_type ) {
			return '';
		}
		// Only content a visitor can see: a public post type (or a synced pattern, which such pages show),
		// and not a post that still asks this visitor for its password.
		if ( ( 'wp_block' !== $post->post_type && ! is_post_type_viewable( $post->post_type ) ) || post_password_required( $post ) ) {
			return '';
		}
		if ( 'publish' !== $post->post_status && ! current_user_can( 'read_post', $post->ID ) ) {
			return '';
		}
		return $post->post_content;
	}

	/** The content of the block widgets that are in a sidebar now (not the inactive ones): widget number => content. */
	private function widgets() {
		$saved  = get_option( 'widget_block', [] );
		$active = [];
		foreach ( (array) get_option( 'sidebars_widgets', [] ) as $sidebar => $ids ) {
			if ( ! is_array( $ids ) || 'wp_inactive_widgets' === $sidebar || 0 === strpos( (string) $sidebar, 'orphaned_widgets' ) ) {
				continue;
			}
			foreach ( $ids as $id ) {
				$number = 0 === strpos( (string) $id, 'block-' ) ? (int) substr( $id, 6 ) : 0;
				if ( $number && is_array( $saved ) && is_string( $saved[ $number ]['content'] ?? null ) ) {
					$active[ $number ] = $saved[ $number ]['content'];
				}
			}
		}
		return $active;
	}

	private function template_content( $id, $type ) {
		$template = get_block_template( $id, $type );
		return $template && ! empty( $template->content ) ? $template->content : '';
	}

	private function search_blocks( $blocks, $form_id, &$visited, $depth ) {
		if ( $depth > 6 ) {
			return null;
		}
		foreach ( $blocks as $block ) {
			$name = $block['blockName'] ?? '';

			if ( self::FORM_BLOCK === $name && ( $block['attrs']['formId'] ?? '' ) === $form_id ) {
				return $block;
			}

			if ( 'core/block' === $name && ! empty( $block['attrs']['ref'] ) ) {
				$key = 'post:' . absint( $block['attrs']['ref'] );
				if ( ! isset( $visited[ $key ] ) ) {
					$visited[ $key ] = true;
					$content = $this->readable_content( absint( $block['attrs']['ref'] ) );
					$found   = '' !== $content ? $this->search_blocks( parse_blocks( $content ), $form_id, $visited, $depth + 1 ) : null;
					if ( $found ) {
						$this->form_source = $this->form_source ?? absint( $block['attrs']['ref'] );
						return $found;
					}
				}
			}

			if ( 'core/template-part' === $name && ! empty( $block['attrs']['slug'] ) ) {
				$theme = ! empty( $block['attrs']['theme'] ) ? $block['attrs']['theme'] : get_stylesheet();
				$key   = 'part:' . $theme . '//' . $block['attrs']['slug'];
				if ( ! isset( $visited[ $key ] ) ) {
					$visited[ $key ] = true;
					$content = $this->template_content( $theme . '//' . $block['attrs']['slug'], 'wp_template_part' );
					$found   = '' !== $content ? $this->search_blocks( parse_blocks( $content ), $form_id, $visited, $depth + 1 ) : null;
					if ( $found ) {
						$this->form_source = $this->form_source ?? 0;
						return $found;
					}
				}
			}

			if ( ! empty( $block['innerBlocks'] ) ) {
				$found = $this->search_blocks( $block['innerBlocks'], $form_id, $visited, $depth );
				if ( $found ) {
					return $found;
				}
			}
		}
		return null;
	}

	/**
	 * Every Input Field of the form, at any depth (fields can sit inside a Row block, or in the steps of a
	 * Multi Step block saved earlier: the form is one page, so every step's fields count).
	 */
	private function collect_fields( $blocks, &$fields ) {
		$registry = WP_Block_Type_Registry::get_instance()->get_registered( self::FIELD_BLOCK );
		foreach ( $blocks as $block ) {
			if ( self::FIELD_BLOCK === ( $block['blockName'] ?? '' ) ) {
				// Saved content holds only values that differ from the defaults: add the defaults back.
				$fields[] = $registry ? $registry->prepare_attributes_for_render( $block['attrs'] ?? [] ) : ( $block['attrs'] ?? [] );
			}
			if ( ! empty( $block['innerBlocks'] ) ) {
				$this->collect_fields( $block['innerBlocks'], $fields );
			}
		}
	}

	/**
	 * What a saved form reads from the request: name => field type, for each field and its "Other" answer. The
	 * Register form (FormHandler.php) reads only these from $_POST, each sanitized by its type.
	 *
	 * @param array $form The saved form block (parse_blocks() shape).
	 * @return string[]
	 */
	public function field_types( $form ) {
		$fields = [];
		$this->collect_fields( $form['innerBlocks'] ?? [], $fields );
		$types = [];
		foreach ( $fields as $field ) {
			$name = (string) ( $field['inputField']['name'] ?? '' );
			if ( '' !== $name ) {
				$type = (string) ( $field['inputField']['type'] ?? 'text' );
				// A hidden field that holds the page's or the referrer's address is an address too.
				$types[ $name ]            = 'hidden' === $type && in_array( $field['typeOptions']['hidden']['source'] ?? '', [ 'pageUrl', 'referrer' ], true ) ? 'url' : $type;
				$types[ $name . '__other' ] = 'text';
			}
		}
		return $types;
	}

	/**
	 * The field checks of a Register form (FormHandler.php), the same as a Contact & Lead form's: every field
	 * at any depth. Passwords are never returned (check_field()), and a hidden field gets its saved or
	 * server value, never the browser's static one.
	 *
	 * @param array $form    The saved form block (parse_blocks() shape).
	 * @param array $input   name => value sent by the browser (unslashed).
	 * @param array $context postId / pageId of the page the form was sent from.
	 * @return array [ 'values' => name => [ name, label, type, value ], 'errors' => name => message ]
	 */
	public function check_fields( $form, $input, $context ) {
		$fields = [];
		$this->collect_fields( $form['innerBlocks'] ?? [], $fields );
		// Only this form's own names are read: each field, its "Other" answer.
		$input  = array_intersect_key( $input, $this->field_types( $form ) );
		$values = [];
		$errors = [];
		foreach ( $fields as $field ) {
			$result = $this->check_field( $field, $input, $context );
			if ( null === $result ) {
				continue;
			}
			if ( isset( $result['error'] ) ) {
				$errors[ $result['name'] ] = $result['error'];
				continue;
			}
			$values[ $result['name'] ] = $result;
		}
		return [ 'values' => $values, 'errors' => $errors ];
	}

	/* =================================================================
	 * Submit
	 * ================================================================= */

	/** The post id when the current visitor may see the post (and knows its password, if it has one), else 0. */
	private static function visible_post( $id ) {
		$post = $id ? get_post( $id ) : null;
		if ( ! $post || post_password_required( $post ) ) {
			return 0;
		}
		return ( is_post_publicly_viewable( $post ) || current_user_can( 'read_post', $post->ID ) ) ? (int) $post->ID : 0;
	}

	private static function fail( $message, $status = 400, $errors = [] ) {
		return new WP_REST_Response( [ 'success' => false, 'message' => $message ] + ( $errors ? [ 'errors' => $errors ] : [] ), $status );
	}

	public function submit( WP_REST_Request $request ) {
		$params  = $request->get_json_params();
		$params  = is_array( $params ) ? $params : [];
		$form_id = self::clean_form_id( $params['formId'] ?? '' );
		$generic = __( 'Your message could not be sent. Please reload the page and try again.', 'b-blocks' );

		// Spam checks. The answer never says which one failed.
		if ( '' === $form_id || ! empty( $params['hp'] ) || ! self::token_ok( $params['token'] ?? '', $form_id ) ) {
			return self::fail( $generic );
		}
		if ( BBlocksOptinRateLimit::exceeded( 'bblocks_form' ) ) {
			return self::fail( __( 'Too many requests. Please wait a moment and try again.', 'b-blocks' ), 429 );
		}

		// Where the form was shown, as the browser says: kept only when this visitor may see that post
		// (no private or draft titles in hidden fields or mails, no forms behind a page password).
		$post_id = self::visible_post( absint( $params['postId'] ?? 0 ) );
		$page_id = self::visible_post( absint( $params['pageId'] ?? 0 ) );
		$form    = $this->find_form( $form_id, [ $post_id, $page_id ] );

		if ( ! $form || ! in_array( $form['attrs']['form']['formType'] ?? '', self::LEAD_TYPES, true ) ) {
			return self::fail( __( 'This form is no longer available.', 'b-blocks' ) );
		}

		// Captcha chosen in the saved form (Turnstile / reCAPTCHA v3 / v2). Same generic answer as the other spam
		// checks, except v2: its checkbox is visible (an answer older than 2 minutes is refused), so the visitor is told.
		$captcha = $form['attrs']['formSpam']['captcha'] ?? 'none';
		if ( 'none' !== $captcha && ! BBlocksFormIntegrations::verify_captcha( $captcha, $params['captcha'] ?? '' ) ) {
			return self::fail( 'recaptcha_v2' === $captcha ? __( 'Please complete the security check.', 'b-blocks' ) : $generic );
		}

		$form_registry = WP_Block_Type_Registry::get_instance()->get_registered( self::FORM_BLOCK );
		$attrs         = $form_registry ? $form_registry->prepare_attributes_for_render( $form['attrs'] ) : $form['attrs'];

		$fields = [];
		$this->collect_fields( $form['innerBlocks'] ?? [], $fields );

		$input   = is_array( $params['fields'] ?? null ) ? $params['fields'] : [];
		$context = [ 'postId' => $post_id, 'pageId' => $page_id ];
		$values  = [];
		$errors  = [];

		foreach ( $fields as $field ) {
			$result = $this->check_field( $field, $input, $context );
			if ( null === $result ) {
				continue; // field without a name, or a type this site may not accept
			}
			if ( isset( $result['error'] ) ) {
				$errors[ $result['name'] ] = $result['error'];
				continue;
			}
			$values[ $result['name'] ] = $result;
		}

		if ( $errors ) {
			return self::fail( __( 'Please check the highlighted fields.', 'b-blocks' ), 422, $errors );
		}

		$actions = $attrs['formActions'] ?? [];
		$email   = $actions['email'] ?? [];

		$email            = self::limit_recipients( $email, [ 'to', 'cc', 'bcc' ], $this->form_source );
		$actions['email'] = $email;

		// The entry is saved first: when the email then fails, the message is still not lost.
		$entry_id = false !== ( $actions['saveEntry'] ?? true ) ? BBlocksFormEntries::save( $form_id, $values, $attrs, $context ) : 0;

		$mail = 'off';
		if ( false !== ( $email['enabled'] ?? true ) ) {
			$mail = $this->send_email( $email, $values, $attrs, $context ) ? 'sent' : 'failed';
		}
		if ( $entry_id ) {
			BBlocksFormEntries::set_mail_status( $entry_id, $mail );
		}
		if ( 'failed' === $mail && ! $entry_id ) {
			return self::fail( __( 'Your message could not be sent. Please try again later.', 'b-blocks' ), 500 );
		}

		/**
		 * After a valid Contact & Lead submission. Integrations hook in here.
		 *
		 * @param array $values   name => [ label, type, value ]
		 * @param array $attrs    Saved attributes of the form block (with defaults).
		 * @param array $context  postId / pageId of the submission, entryId (0 when not saved), mail status.
		 */
		do_action( 'b_blocks_form_submitted', $values, $attrs, $context + [ 'entryId' => $entry_id, 'mail' => $mail ] );

		$redirect = $actions['redirect'] ?? [];
		$url      = ! empty( $redirect['enabled'] ) ? esc_url_raw( $redirect['url'] ?? '', [ 'http', 'https' ] ) : '';

		// The saved success message (line breaks kept). Empty, or still a block default: the default, translated.
		$success  = sanitize_textarea_field( (string) ( $attrs['formSuccess']['message'] ?? '' ) );
		$defaults = [
			'Thank you! Your message has been sent.' => __( 'Thank you! Your message has been sent.', 'b-blocks' ),
			'Thanks for subscribing!'                => __( 'Thanks for subscribing!', 'b-blocks' ),
		];
		if ( '' === trim( $success ) || isset( $defaults[ $success ] ) ) {
			$success = $defaults[ $success ] ?? $defaults['Thank you! Your message has been sent.'];
		}

		return new WP_REST_Response( array_filter( [
			'success'  => true,
			'message'  => $success,
			'redirect' => $url,
		] ) );
	}

	/* =================================================================
	 * Field validation (mirrors input-field/Components/hooks/useTypeValidate.js)
	 * ================================================================= */

	private static function message( $field, $rule, $limit = '' ) {
		$custom   = (string) ( $field['fieldMessages'][ $rule ] ?? '' );
		$defaults = [
			'missing'   => __( 'This field is required.', 'b-blocks' ),
			'invalid'   => __( 'Please enter a valid value.', 'b-blocks' ),
			/* translators: %s: minimum number of characters. */
			'minLength' => __( 'Please enter at least %s characters.', 'b-blocks' ),
			/* translators: %s: maximum number of characters. */
			'maxLength' => __( 'Please enter no more than %s characters.', 'b-blocks' ),
			'pattern'   => __( 'Please match the requested format.', 'b-blocks' ),
			'match'     => __( 'The values do not match.', 'b-blocks' ),
			'domain'    => __( 'This email domain is not allowed.', 'b-blocks' ),
			/* translators: %s: the lowest value allowed. */
			'min'       => __( 'The value must be %s or more.', 'b-blocks' ),
			/* translators: %s: the highest value allowed. */
			'max'       => __( 'The value must be %s or less.', 'b-blocks' ),
			'step'      => __( 'Please enter a valid step value.', 'b-blocks' ),
			/* translators: %s: minimum number of options. */
			'minSelect' => __( 'Please select at least %s options.', 'b-blocks' ),
			/* translators: %s: maximum number of options. */
			'maxSelect' => __( 'Please select no more than %s options.', 'b-blocks' ),
		];

		// The original four types keep their own required/invalid messages (the boxes the editor shows for them).
		// A fieldMessages value left from an earlier type of the field is hidden in the editor and not used.
		$type   = $field['inputField']['type'] ?? 'text';
		$legacy = $field['validation']['errorMessage'] ?? [];
		if ( 'missing' === $rule && in_array( $type, [ 'text', 'email', 'password', 'url' ], true ) ) {
			$custom = $legacy[ $type ]['missing'] ?? ( $legacy['text']['missing'] ?? '' );
			// Still the block's default (saved in English; also the old "This Field…"): the translated default.
			if ( in_array( $custom, [ 'This field is required.', 'This Field is required.' ], true ) ) {
				$custom = '';
			}
		}
		if ( 'invalid' === $rule && 'email' === $type ) {
			$custom = $legacy['email']['invalid'] ?? '';
			// No Invalid Message saved: the page's text for email fields (formText emailInvalid).
			if ( '' === $custom ) {
				$custom = __( 'Please enter a valid email address.', 'b-blocks' );
			}
		}

		$text = '' !== $custom ? $custom : ( $defaults[ $rule ] ?? $defaults['invalid'] );
		return sanitize_text_field( str_replace( '%s', (string) $limit, $text ) );
	}

	private static function num( $value ) {
		return ( '' === $value || null === $value || ! is_numeric( $value ) ) ? null : (float) $value;
	}

	private static function pattern_ok( $pattern, $value ) {
		$regex = '~^(?:' . str_replace( '~', '\~', $pattern ) . ')$~u';
		$match = @preg_match( $regex, $value ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- an author's invalid pattern must not raise a warning.
		return false === $match ? true : 1 === $match; // an invalid pattern counts as no pattern
	}

	/** Min/max of a date field, fixed or relative to today (site timezone). */
	private static function date_limit( $opts, $which, $with_time ) {
		$mode = $opts[ $which . 'Mode' ] ?? '';
		if ( 'fixed' === $mode ) {
			return (string) ( $opts[ $which ] ?? '' );
		}
		if ( 'today' === $mode ) {
			$day = wp_date( 'Y-m-d', time() + (int) ( $opts[ $which . 'Days' ] ?? 0 ) * DAY_IN_SECONDS );
			return $with_time ? $day . 'T' . ( 'min' === $which ? '00:00' : '23:59' ) : $day;
		}
		return '';
	}

	/**
	 * Validates and sanitizes one field from the saved settings.
	 * Returns null (skip), [ 'name', 'error' ] or [ 'name', 'label', 'type', 'value' ].
	 */
	private function check_field( $field, $input, $context ) {
		$type = $field['inputField']['type'] ?? 'text';
		$name = (string) ( $field['inputField']['name'] ?? '' );

		// Passwords are never collected or emailed by a Contact & Lead form. Any other type (such as
		// a Pro field left in a saved form) is dropped, whatever the markup sent.
		if ( '' === $name || 'password' === $type || ! in_array( $type, self::FREE_TYPES, true ) ) {
			return null;
		}

		$opts     = $field['typeOptions'][ $type ] ?? [];
		$label    = wp_strip_all_tags( $field['label']['text'] ?? $name );
		$required = ! empty( $field['options']['isRequired'] );
		$out      = fn( $value ) => [ 'name' => $name, 'label' => '' !== $label ? $label : $name, 'type' => $type, 'value' => $value ];
		$err      = fn( $rule, $limit = '' ) => [ 'name' => $name, 'error' => self::message( $field, $rule, $limit ) ];

		if ( 'hidden' === $type ) {
			return $out( $this->hidden_value( $field, $opts, $input[ $name ] ?? '', $context ) );
		}
		$raw     = $input[ $name ] ?? '';
		$is_list = 'checkbox' === $type || ( 'select' === $type && ! empty( $opts['multiple'] ) );
		// Read-only field: the value saved in the editor (today for "Default to today"), never the request's. Only for
		// the types that offer Read-only (FieldOptions.js): a setting left over from before a type change is ignored.
		if ( ! empty( $field['fieldOptions']['readOnly'] ) && in_array( $type, [ 'text', 'email', 'url', 'tel', 'number', 'textarea', 'date', 'time', 'datetime' ], true ) ) {
			$raw = (string) ( $field['inputField']['value'] ?? '' );
			if ( '' === $raw && 'date' === $type && ! empty( $opts['defaultToday'] ) ) {
				$raw = wp_date( 'Y-m-d' );
			}
		}

		if ( $is_list ) {
			$list = array_values( array_filter( array_map( fn( $v ) => is_scalar( $v ) ? sanitize_text_field( (string) $v ) : '', (array) $raw ), 'strlen' ) );
			if ( ! $list ) {
				return $required ? $err( 'missing' ) : $out( [] );
			}
			// Both sides sanitized: a choice such as "< 18" still matches.
			$allowed = array_map( fn( $c ) => sanitize_text_field( $c['value'] ?? '' ), (array) ( $field['choices'] ?? [] ) );
			if ( array_diff( $list, $allowed ) ) {
				return $err( 'invalid' );
			}
			$min = self::num( $opts['minSelect'] ?? '' );
			$max = self::num( $opts['maxSelect'] ?? '' );
			if ( 'checkbox' === $type && null !== $min && count( $list ) < $min ) {
				return $err( 'minSelect', $min + 0 );
			}
			if ( null !== $max && count( $list ) > $max ) {
				return $err( 'maxSelect', $max + 0 );
			}
			return $out( array_unique( $list ) );
		}

		$value = is_scalar( $raw ) ? trim( (string) $raw ) : '';
		if ( mb_strlen( $value ) > self::MAX_LENGTH ) {
			return $err( 'maxLength', self::MAX_LENGTH );
		}
		if ( '' === $value ) {
			return $required ? $err( 'missing' ) : $out( '' );
		}

		switch ( $type ) {
			case 'text':
			case 'textarea':
				$min = self::num( $opts['minLength'] ?? '' );
				$max = self::num( $opts['maxLength'] ?? '' );
				// WordPress's sanitizers write a lone "<" as "&lt;": counted as the one character the visitor typed.
				$typed = str_replace( '&lt;', '<', $value );
				if ( null !== $min && mb_strlen( $typed ) < $min ) {
					return $err( 'minLength', $min + 0 );
				}
				if ( null !== $max && mb_strlen( $typed ) > $max ) {
					return $err( 'maxLength', $max + 0 );
				}
				if ( 'text' === $type && ! empty( $opts['pattern'] ) && ! self::pattern_ok( $opts['pattern'], $typed ) ) {
					return $err( 'pattern' );
				}
				return $out( BBlocksSanitizer::sanitize( [ $name => 'textarea' === $type ? 'textarea' : 'string' ], [ $name => $value ] )[ $name ] );

			case 'email':
				$email = sanitize_email( $value );
				if ( '' === $email || ! is_email( $email ) ) {
					return $err( 'invalid' );
				}
				$domain  = strtolower( substr( strrchr( $email, '@' ), 1 ) );
				$list    = fn( $s ) => array_filter( array_map( fn( $d ) => ltrim( strtolower( trim( $d ) ), '@' ), preg_split( '/[\s,]+/', (string) $s ) ) );
				$allowed = $list( $opts['allowedDomains'] ?? '' );
				if ( ( $allowed && ! in_array( $domain, $allowed, true ) ) || in_array( $domain, $list( $opts['blockedDomains'] ?? '' ), true ) ) {
					return $err( 'domain' );
				}
				if ( ! empty( $opts['confirmOf'] ) && trim( (string) ( $input[ $opts['confirmOf'] ] ?? '' ) ) !== $value ) {
					return $err( 'match' );
				}
				return $out( $email );

			case 'url':
				// An address with a real host (example.com, localhost or an IP), http(s):// or none, no spaces
				// (same rule as useTypeValidate.js).
				if ( ! preg_match( '~^(https?://)?(localhost|(\d{1,3}\.){3}\d{1,3}|([a-z0-9\x{00a1}-\x{ffff}]([a-z0-9\x{00a1}-\x{ffff}-]*[a-z0-9\x{00a1}-\x{ffff}])?\.)+[a-z\x{00a1}-\x{ffff}]{2,})(:\d{1,5})?([/?#]\S*)?$~iu', $value ) ) {
					return $err( 'invalid' );
				}
				$url = esc_url_raw( $value, [ 'http', 'https' ] );
				if ( '' === $url || ! wp_http_validate_url( $url ) && ! filter_var( $url, FILTER_VALIDATE_URL ) ) {
					return $err( 'invalid' );
				}
				if ( ! empty( $opts['httpsOnly'] ) && 0 !== stripos( $url, 'https://' ) ) {
					return $err( 'invalid' );
				}
				return $out( $url );

			case 'tel':
				$digits = preg_replace( '/[\s()+\-.]/', '', $value );
				if ( ! preg_match( '/^\d+$/', $digits ) ) {
					return $err( 'invalid' );
				}
				$min = self::num( $opts['minLength'] ?? '' );
				$max = self::num( $opts['maxLength'] ?? '' );
				if ( null !== $min && strlen( $digits ) < $min ) {
					return $err( 'minLength', $min + 0 );
				}
				if ( null !== $max && strlen( $digits ) > $max ) {
					return $err( 'maxLength', $max + 0 );
				}
				if ( ! empty( $opts['pattern'] ) && ! self::pattern_ok( $opts['pattern'], $value ) ) {
					return $err( 'pattern' );
				}
				return $out( sanitize_text_field( $value ) );

			case 'number':
			case 'range':
				if ( ! is_numeric( $value ) ) {
					return $err( 'invalid' );
				}
				$n    = (float) $value;
				$min  = self::num( $opts['min'] ?? ( 'range' === $type ? 0 : '' ) );
				$max  = self::num( $opts['max'] ?? ( 'range' === $type ? 100 : '' ) );
				$step = self::num( $opts['step'] ?? '' );
				if ( 'range' === $type ) {
					$min = $min ?? 0.0;
					$max = $max ?? 100.0;
				}
				if ( null !== $min && $n < $min ) {
					return $err( 'min', $min + 0 );
				}
				if ( null !== $max && $n > $max ) {
					return $err( 'max', $max + 0 );
				}
				if ( $step && $step > 0 ) {
					$q = ( $n - ( $min ?? 0 ) ) / $step;
					if ( abs( $q - round( $q ) ) > 1e-9 ) {
						return $err( 'step' );
					}
				}
				// As typed: 00123 can be a customer number.
				return $out( trim( (string) $value ) );

			case 'select':
			case 'radio':
				$value   = sanitize_text_field( $value );
				$allowed = array_map( fn( $c ) => sanitize_text_field( $c['value'] ?? '' ), (array) ( $field['choices'] ?? [] ) );
				if ( 'radio' === $type && ! empty( $opts['other'] ) && '__other' === $value ) {
					$other_raw = $input[ $name . '__other' ] ?? '';
					$other     = trim( sanitize_text_field( is_scalar( $other_raw ) ? (string) $other_raw : '' ) );
					// "Other" picked with empty text is no answer (same rule as the browser).
					if ( '' === $other ) {
						return $required ? $err( 'missing' ) : $out( '' );
					}
					return $out( mb_substr( $other, 0, 500 ) );
				}
				if ( ! in_array( $value, $allowed, true ) ) {
					return $err( 'invalid' );
				}
				return $out( $value );

			case 'consent':
				if ( 'yes' !== $value ) {
					return $required ? $err( 'missing' ) : $out( '' );
				}
				// Proof of consent: the entry keeps the text the visitor agreed to, as it read at submit time.
				$consent                = $out( 'yes' );
				$consent['consentText'] = trim( wp_strip_all_tags( (string) ( ( $opts['text'] ?? '' ) ?: ( $field['label']['text'] ?? '' ) ) ) );
				return $consent;

			case 'date':
			case 'datetime':
				$with_time = 'datetime' === $type;
				$format    = $with_time ? 'Y-m-d\TH:i' : 'Y-m-d';
				$date      = DateTime::createFromFormat( $format, $value );
				if ( ! $date || $date->format( $format ) !== $value ) {
					return $err( 'invalid' );
				}
				$min = self::date_limit( $opts, 'min', $with_time );
				$max = self::date_limit( $opts, 'max', $with_time );
				if ( '' !== $min && $value < $min ) {
					return $err( 'min', str_replace( 'T', ' ', $min ) );
				}
				if ( '' !== $max && $value > $max ) {
					return $err( 'max', str_replace( 'T', ' ', $max ) );
				}
				return $out( $value );

			case 'time':
				if ( ! preg_match( '/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/', $value ) ) {
					return $err( 'invalid' );
				}
				$time = substr( $value, 0, 5 );
				if ( ! empty( $opts['min'] ) && $time < $opts['min'] ) {
					return $err( 'min', $opts['min'] );
				}
				if ( ! empty( $opts['max'] ) && $time > $opts['max'] ) {
					return $err( 'max', $opts['max'] );
				}
				// Step (minutes), counted from Earliest or midnight, as the browser does.
				$step = self::num( $opts['step'] ?? '' );
				if ( $step && $step > 0 ) {
					$minutes = fn( $t ) => (int) substr( $t, 0, 2 ) * 60 + (int) substr( $t, 3, 2 );
					$base    = preg_match( '/^\d{2}:\d{2}/', (string) ( $opts['min'] ?? '' ) ) ? $minutes( $opts['min'] ) : 0;
					$q       = ( $minutes( $time ) - $base ) / $step;
					if ( abs( $q - round( $q ) ) > 1e-9 || ( strlen( $value ) > 5 && '00' !== substr( $value, 6, 2 ) ) ) {
						return $err( 'step' );
					}
				}
				return $out( $time );
		}

		return null;
	}

	/** Hidden fields: the server fills what it knows; only page URL, query value and referrer come from the browser. */
	private function hidden_value( $field, $opts, $client, $context ) {
		$client  = is_scalar( $client ) ? mb_substr( (string) $client, 0, 2000 ) : '';
		$page_id = $context['pageId'] ?: $context['postId'];

		switch ( $opts['source'] ?? 'static' ) {
			case 'pageUrl':
			case 'referrer':
				return esc_url_raw( $client, [ 'http', 'https' ] );
			case 'query':
				return sanitize_text_field( $client );
			case 'pageTitle':
				return $page_id ? wp_strip_all_tags( get_the_title( $page_id ) ) : '';
			case 'postId':
				return $page_id ? (string) $page_id : '';
			case 'userEmail':
				return is_user_logged_in() ? wp_get_current_user()->user_email : '';
			case 'userName':
				return is_user_logged_in() ? wp_get_current_user()->display_name : '';
			case 'date':
				return wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ) );
			default:
				return sanitize_text_field( (string) ( $field['inputField']['value'] ?? '' ) ); // the saved value, never the client's
		}
	}

	/* =================================================================
	 * Email notification
	 * ================================================================= */

	private static function header_safe( $value ) {
		return trim( str_replace( [ "\r", "\n" ], ' ', (string) $value ) );
	}

	public static function emails( $list ) {
		return array_values( array_filter( array_map( fn( $e ) => sanitize_email( trim( $e ) ), explode( ',', (string) $list ) ), 'is_email' ) );
	}

	/** The notification to the site owner; Reply-To is the visitor's first email address. */
	public function send_email( $email, $values, $attrs, $context ) {
		$to = self::emails( $email['to'] ?? '' );
		if ( ! $to ) {
			$admin = get_option( 'admin_email' );
			$to    = is_email( $admin ) ? [ $admin ] : [];
		}
		if ( ! $to ) {
			return false;
		}

		$page_id = $context['pageId'] ?: $context['postId'];
		$text    = fn( $v ) => is_array( $v ) ? implode( ', ', $v ) : (string) $v;

		// [field] tags: plain text in the subject, escaped HTML in the body.
		$tags = [
			// No form name: the name of the form type.
			'form_title' => '' !== ( $attrs['formName'] ?? '' ) ? $attrs['formName'] : ( [
				'newsletter' => __( 'Newsletter form', 'b-blocks' ),
				'custom'     => __( 'Custom form', 'b-blocks' ),
			][ $attrs['form']['formType'] ?? '' ] ?? __( 'Contact form', 'b-blocks' ) ),
			'page_url'   => $page_id ? get_permalink( $page_id ) : home_url( '/' ),
			'site_name'  => wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ),
		];
		foreach ( $values as $name => $item ) {
			$tags[ $name ] = $text( $item['value'] );
		}

		$rows = '';
		foreach ( $values as $item ) {
			if ( '' === $text( $item['value'] ) || 'consent' === $item['type'] && 'yes' !== $item['value'] ) {
				continue;
			}
			$shown = 'consent' === $item['type'] ? __( 'Yes', 'b-blocks' ) : $text( $item['value'] );
			$rows .= '<tr><th style="text-align:left;padding:6px 12px 6px 0;vertical-align:top">' . esc_html( $item['label'] ) . '</th><td style="padding:6px 0">' . nl2br( esc_html( $shown ) ) . '</td></tr>';
		}
		$all_fields = '<table cellspacing="0" cellpadding="0">' . $rows . '</table>';

		$subject = (string) ( $email['subject'] ?? '' );
		$body    = (string) ( $email['body'] ?? '' );
		$subject = '' !== $subject ? $subject : __( 'New message from [form_title]', 'b-blocks' );
		$body    = '' !== $body ? $body : '[all_fields]';
		// A subject still at its block default (saved in English) is sent translated.
		if ( 'New message from [form_title]' === $subject ) {
			$subject = __( 'New message from [form_title]', 'b-blocks' );
		}

		$body = wp_kses_post( $body ); // the author's template, before any visitor value goes in

		// Tags of fields this form does not have (or that were left out, e.g. a Pro type in a saved
		// form) are removed from the author's template rather than sent as literal text. This runs
		// before visitor values go in, so brackets a visitor typed are kept.
		$known   = array_merge( array_keys( $tags ), [ 'all_fields' ] );
		$strip   = fn( $s ) => preg_replace_callback( '/\[([A-Za-z0-9_-]+)\]/', fn( $m ) => in_array( $m[1], $known, true ) ? $m[0] : '', $s );
		$subject = $strip( $subject );
		$body    = $strip( $body );
		foreach ( $tags as $tag => $value ) {
			$subject = str_replace( '[' . $tag . ']', $value, $subject );
			$body    = str_replace( '[' . $tag . ']', 'page_url' === $tag ? esc_url( $value ) : nl2br( esc_html( $value ) ), $body );
		}
		$body = str_replace( '[all_fields]', $all_fields, $body );

		$headers = [ 'Content-Type: text/html; charset=UTF-8' ];

		// Settings → Forms: default sender. Empty keeps WordPress' own From (or an SMTP plugin's).
		$forms_settings = BBlocksFormEntries::settings();
		if ( is_email( $forms_settings['fromEmail'] ) ) {
			$from_name = self::header_safe( wp_strip_all_tags( $forms_settings['fromName'] ) );
			$headers[] = 'From: ' . ( '' !== $from_name ? '"' . str_replace( '"', '', $from_name ) . '" <' . $forms_settings['fromEmail'] . '>' : $forms_settings['fromEmail'] );
		}
		foreach ( self::emails( $email['cc'] ?? '' ) as $cc ) {
			$headers[] = 'Cc: ' . $cc;
		}
		foreach ( self::emails( $email['bcc'] ?? '' ) as $bcc ) {
			$headers[] = 'Bcc: ' . $bcc;
		}
		foreach ( $values as $item ) {
			if ( 'email' === $item['type'] && is_string( $item['value'] ) && is_email( $item['value'] ) ) {
				$headers[] = 'Reply-To: ' . self::header_safe( $item['value'] );
				break;
			}
		}

		$failed = function ( $error ) {
			if ( defined( 'WP_DEBUG' ) && WP_DEBUG && defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
				error_log( 'bBlocks form: email failed - ' . $error->get_error_message() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
			}
		};
		add_action( 'wp_mail_failed', $failed );
		$sent = wp_mail( $to, self::header_safe( wp_strip_all_tags( $subject ) ), $body, $headers );
		remove_action( 'wp_mail_failed', $failed );

		return $sent;
	}
}

new BBlocksFormContactHandler();
