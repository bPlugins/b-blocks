<?php
namespace BBlocks\Inc\Templates;

use BBlocks\Inc\BlocksList;
use BBlocks\Inc\Sanitize;

if ( !defined( 'ABSPATH' ) ) {
	exit;
}

require_once B_BLOCKS_DIR_PATH . '/includes/Templates/Image.php';

class Templates {
	public function __construct() {
		add_action( 'wp_ajax_bblocks_templates_main', [$this, 'bblocks_templates_main'] );
		add_action( 'wp_ajax_bblocks_templates', [$this, 'bblocks_templates'] );
		add_action( 'wp_ajax_bblocks_template_import', [$this, 'bblocks_template_import'] );
		add_action( 'wp_ajax_bblocks_template_counts', [$this, 'bblocks_template_counts'] );
		add_action( 'wp_ajax_bblocks_template_favorites', [$this, 'bblocks_template_favorites'] );
		add_action( 'wp_ajax_bblocks_template_consent', [$this, 'bblocks_template_consent'] );
	}

	/**
	 * Accurate Free/Pro counts per category for a type.
	 *
	 * Shape: { all, free, pro, categories: { <cat>: { total, free, pro } } }
	 */
	public function bblocks_template_counts(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bblocks_templates' )){
			wp_send_json_error( __( 'Invalid Request', 'b-blocks' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Unauthorized', 'b-blocks' ) );
		}

		self::require_consent();

		$type = 'pages' === sanitize_text_field( wp_unslash( $_POST['type'] ?? 'patterns' ) ) ? 'pages' : 'patterns';
		$data = $this->catalog_counts( $type );

		wp_send_json_success( [
			'all'        => $data['all'],
			'free'       => $data['free'],
			'pro'        => $data['pro'],
			'categories' => (object) $data['categories'],
		] );
	}

	/**
	 * Counts per category of the b-blocks templates of a type that the free plugin lists.
	 *
	 * The library holds the templates of every bPlugins plugin, and its taxonomy
	 * endpoint only knows global totals (no per-plugin or per-category free/pro
	 * split). So the full lightweight b-blocks catalog (ID + category) is pulled and
	 * tallied. The API returns at most 100 templates per request, hence the paging.
	 * A complete tally is cached for 6 hours; both endpoints above read it.
	 *
	 * Templates tagged "pro" are built with blocks and options that only bBlocks Pro has: the free plugin leaves
	 * them out (pro is always 0), so every template it lists can be imported.
	 *
	 * @param string $type patterns or pages.
	 * @return array { all, free, pro, categories: [ <cat> => { total, free, pro } ] }
	 */
	private function catalog_counts( $type ) {
		$cacheKey = 'bblocks_tpl_counts_free_' . $type;
		$cached   = get_transient( $cacheKey );
		if ( false !== $cached ) {
			// Older caches stored categories as an object.
			$cached['categories'] = (array) $cached['categories'];
			return $cached;
		}

		$limit = 100;
		$page  = 0;
		$items = [];
		$batch = [];
		$total = 0;
		$guard = 0;

		do {
			$response = self::request( self::api_base() . '/wp-json/gutenberg-templates/v1/blocks?' . http_build_query( [
				'type'     => $type,
				'start'    => $page,
				'end'      => $page + 1,
				'plugin'   => 'b-blocks',
				'category' => 'all',
				'keywords' => '',
				'limit'    => $limit,
				'fields'   => 'ID,category',
			] ), [ 'timeout' => 20, 'user-agent' => 'bBlocks/' . B_BLOCKS_VERSION ] );

			if ( is_wp_error( $response ) ) {
				break;
			}

			$body  = json_decode( wp_remote_retrieve_body( $response ), true );
			$batch = isset( $body['patterns'] ) && is_array( $body['patterns'] ) ? $body['patterns'] : [];
			$total = isset( $body['count'] ) ? (int) $body['count'] : count( $items );
			$items = array_merge( $items, $batch );

			$page++;
			$guard++;
		} while ( count( $batch ) === $limit && count( $items ) < $total && $guard < 20 );

		$cats    = [];
		$allFree = 0;

		foreach ( $items as $it ) {
			$itemCats = isset( $it['category'] ) && is_array( $it['category'] ) ? $it['category'] : [];

			if ( in_array( 'pro', $itemCats, true ) ) {
				continue;
			}
			$allFree++;

			foreach ( $itemCats as $c ) {
				$c = is_scalar( $c ) ? sanitize_text_field( $c ) : '';
				if ( '' === $c || 'free' === $c ) {
					continue;
				}
				if ( ! isset( $cats[ $c ] ) ) {
					$cats[ $c ] = [ 'total' => 0, 'free' => 0, 'pro' => 0 ];
				}
				$cats[ $c ]['total']++;
				$cats[ $c ]['free']++;
			}
		}

		$data = [
			'all'        => $allFree,
			'free'       => $allFree,
			'pro'        => 0,
			'categories' => $cats,
		];

		// Cache only a complete tally (don't cache partial results from a failed run).
		if ( count( $items ) >= $total && $total > 0 ) {
			set_transient( $cacheKey, $data, 6 * HOUR_IN_SECONDS );
		}

		return $data;
	}

	public function bblocks_templates_main(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? null ) );
		$type = sanitize_text_field( wp_unslash( $_POST['type'] ?? 'patterns' ) );

		if( !wp_verify_nonce( $nonce, 'bblocks_templates' )){
			wp_send_json_error( __( 'Invalid Request', 'b-blocks' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Unauthorized', 'b-blocks' ) );
		}

		self::require_consent();

		$typeName   = 'patterns' === $type ? 'patterns' : 'pages';
		$typeFilter = $typeName . '-category';
		$response   = self::request( self::api_base() . "/wp-json/gutenberg-templates/v1/taxonomy/taxonomies/plugin,type,{$typeFilter}?" . http_build_query( [
			'plugin' => 'b-blocks',
		] ), [ 'timeout' => 15, 'user-agent' => 'bBlocks/' . B_BLOCKS_VERSION ] );

		$body   = json_decode( wp_remote_retrieve_body( $response ) );
		$counts = $this->catalog_counts( $typeName );

		// The taxonomy lists the categories of every bPlugins plugin with their global counts. Keep
		// only the categories that have b-blocks templates the free plugin lists, with those counts — the
		// same numbers bblocks_template_counts returns, so the sidebar does not change once those load.
		// The "pro" category is never listed. If the catalog could not be read, send the rest unchanged.
		if ( $body && isset( $body->{$typeFilter} ) && is_array( $body->{$typeFilter} ) ) {
			$body->{$typeFilter} = array_values( array_filter( $body->{$typeFilter}, fn( $cat ) => 'pro' !== ( $cat->name ?? '' ) ) );
		}
		if ( $body && isset( $body->{$typeFilter} ) && is_array( $body->{$typeFilter} ) && $counts['all'] > 0 ) {
			$cats = [];
			foreach ( $body->{$typeFilter} as $cat ) {
				if ( 'free' === $cat->name ) {
					$cat->count = $counts['free'];
				} elseif ( isset( $counts['categories'][ $cat->name ] ) ) {
					$cat->count = $counts['categories'][ $cat->name ]['total'];
				} else {
					continue;
				}
				$cats[] = $cat;
			}
			$body->{$typeFilter} = $cats;

			// The type total (used until the counts load) is also global; make it b-blocks only.
			foreach ( (array) ( $body->type ?? [] ) as $t ) {
				if ( $typeName === $t->name ) {
					$t->count = $counts['all'];
				}
			}
		}

		wp_send_json_success( $body );
	}

	public function bblocks_templates(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? null ) );

		if( !wp_verify_nonce( $nonce, 'bblocks_templates' )){
			wp_send_json_error( __( 'Invalid Request', 'b-blocks' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Unauthorized', 'b-blocks' ) );
		}

		self::require_consent();

		$type = sanitize_text_field( wp_unslash( $_POST['type'] ?? 'patterns') ) ;
        $category = sanitize_text_field( wp_unslash( $_POST['category'] ?? 'all' ) );
        $pageNumber = absint( wp_unslash( $_POST['pageNumber'] ?? 1 ) );
        $pageNumber = $pageNumber > 0 ? $pageNumber : 1;
        $start = $pageNumber - 1;
        $search = sanitize_text_field( wp_unslash( $_POST['search'] ?? '' ) );
		$perPage = max( 1, min( 100, absint( wp_unslash( $_POST['perPage'] ?? 9 ) ) ) );

		$typeFilter = 'patterns' === $type ? 'patterns': 'pages';

		// Templates tagged "pro" need bBlocks Pro (catalog_counts()): the free plugin does not list them.
		if ( 'pro' === $category ) {
			wp_send_json_success( [ 'count' => 0, 'patterns' => [] ] );
		}

		try {
			$query = [
				'type'     => $typeFilter,
				'category' => $category,
				'plugin'   => 'b-blocks',
				'keywords' => $search,
			];
			$args  = [ 'timeout' => 15, 'user-agent' => 'bBlocks/' . B_BLOCKS_VERSION ];

			// The library cannot leave a category out, so the IDs of every match are read first (100 a request,
			// cached for an hour), in the library's order, with 0 for a Pro template. Pages count free ones only.
			$listKey = 'bblocks_tpl_counts_list_' . md5( wp_json_encode( $query ) );
			$matches = get_transient( $listKey );
			if ( ! is_array( $matches ) ) {
				$matches = [];
				$apiPage = 0;
				do {
					$response = self::request( self::api_base() . '/wp-json/gutenberg-templates/v1/blocks?' . http_build_query( $query + [
						'start'  => $apiPage,
						'end'    => $apiPage + 1,
						'limit'  => 100,
						'fields' => 'ID,category',
					] ), [ 'timeout' => 20 ] + $args );

					if ( is_wp_error( $response ) ) {
						wp_send_json_error( $response->get_error_message() );
					}

					$list  = json_decode( wp_remote_retrieve_body( $response ), true );
					$batch = isset( $list['patterns'] ) && is_array( $list['patterns'] ) ? $list['patterns'] : [];
					$total = isset( $list['count'] ) ? (int) $list['count'] : 0;
					foreach ( $batch as $item ) {
						$matches[] = in_array( 'pro', (array) ( $item['category'] ?? [] ), true ) ? 0 : absint( $item['ID'] ?? 0 );
					}
					$apiPage++;
				} while ( 100 === count( $batch ) && count( $matches ) < $total && $apiPage < 20 );

				// Kept only for a category list without a search, and only for "all" or a category the library has
				// templates in: a typed search or a made-up category would add a new stored entry for every value sent.
				if ( '' === $search && preg_match( '/^[a-z0-9_-]{1,50}$/', $category ) && ( 'all' === $category || $matches ) ) {
					set_transient( $listKey, $matches, HOUR_IN_SECONDS );
				}
			}

			$free = array_keys( array_filter( $matches ) ); // positions of the free templates in the library's list
			$want = array_slice( $free, $start * $perPage, $perPage );
			$body = (object) [ 'count' => count( $free ), 'patterns' => [] ];

			if ( $want ) {
				// Full templates of this page: the smallest library page size that holds them all in one page
				// (several pages of 100 when they lie further apart).
				$first = $want[0];
				$last  = end( $want );
				$limit = min( $last - $first + 1, 100 );
				while ( $limit < 100 && intdiv( $first, $limit ) !== intdiv( $last, $limit ) ) {
					$limit++;
				}

				$items = [];
				for ( $apiPage = intdiv( $first, $limit ); $apiPage <= intdiv( $last, $limit ); $apiPage++ ) {
					$response = self::request( self::api_base() . '/wp-json/gutenberg-templates/v1/blocks?' . http_build_query( $query + [
						'start'  => $apiPage,
						'end'    => $apiPage + 1,
						'limit'  => $limit,
						'fields' => 'ID,category,keywords,original_content,thumbnail,title,type,url,preview_url',
					] ), $args );

					$page = json_decode( wp_remote_retrieve_body( $response ) );
					foreach ( (array) ( $page->patterns ?? [] ) as $i => $template ) {
						$items[ $apiPage * $limit + $i ] = $template;
					}
				}

				// A template the library added or removed since the list was cached is skipped.
				foreach ( $want as $position ) {
					if ( isset( $items[ $position ]->ID ) && absint( $items[ $position ]->ID ) === $matches[ $position ] ) {
						$body->patterns[] = $items[ $position ];
					}
				}
			}

			foreach ( (array) ( $body->patterns ?? [] ) as $template ) {
				if ( isset( $template->original_content ) ) {
					$template->original_content = Image::without_outside_files( Sanitize::blocks( $template->original_content ) );
				}
			}

			wp_send_json_success( $body );
		} catch (\Throwable $th) {
			wp_send_json_error( __( 'The templates could not be loaded. Please try again.', 'b-blocks' ) );
		}
	}

	public function bblocks_template_import(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bblocks_templates' )){
			wp_send_json_error( __( 'Invalid Request', 'b-blocks' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Unauthorized', 'b-blocks' ) );
		}

		self::require_consent();

		try {
			// Only the template's ID comes from the request: the markup is read here from the template library, never
			// taken from the browser. The library has no single-template route, so the template's position in the
			// b-blocks list (the same list, cached for an hour, that the browser was shown) gives one page of one item.
			$id    = absint( wp_unslash( $_POST['id'] ?? 0 ) );
			$query = [
				'type'     => 'pages' === sanitize_key( wp_unslash( $_POST['type'] ?? '' ) ) ? 'pages' : 'patterns',
				'category' => 'all',
				'plugin'   => 'b-blocks',
				'keywords' => '',
			];
			$args  = [ 'timeout' => 20, 'user-agent' => 'bBlocks/' . B_BLOCKS_VERSION ];

			$listKey = 'bblocks_tpl_counts_list_' . md5( wp_json_encode( $query ) );
			$matches = get_transient( $listKey );
			if ( ! is_array( $matches ) ) {
				$matches = [];
				$apiPage = 0;
				do {
					$response = self::request( self::api_base() . '/wp-json/gutenberg-templates/v1/blocks?' . http_build_query( $query + [
						'start'  => $apiPage,
						'end'    => $apiPage + 1,
						'limit'  => 100,
						'fields' => 'ID,category',
					] ), $args );

					if ( is_wp_error( $response ) ) {
						wp_send_json_error( $response->get_error_message() );
					}

					$list  = json_decode( wp_remote_retrieve_body( $response ), true );
					$batch = isset( $list['patterns'] ) && is_array( $list['patterns'] ) ? $list['patterns'] : [];
					$total = isset( $list['count'] ) ? (int) $list['count'] : 0;
					foreach ( $batch as $item ) {
						$matches[] = in_array( 'pro', (array) ( $item['category'] ?? [] ), true ) ? 0 : absint( $item['ID'] ?? 0 );
					}
					$apiPage++;
				} while ( 100 === count( $batch ) && count( $matches ) < $total && $apiPage < 20 );

				if ( $matches ) {
					set_transient( $listKey, $matches, HOUR_IN_SECONDS );
				}
			}

			// A Pro template is stored as 0, so it is never found here.
			$position = $id ? array_search( $id, $matches, true ) : false;
			$source   = '';
			if ( false !== $position ) {
				$response = self::request( self::api_base() . '/wp-json/gutenberg-templates/v1/blocks?' . http_build_query( $query + [
					'start'  => $position,
					'end'    => $position + 1,
					'limit'  => 1,
					'fields' => 'ID,original_content',
				] ), $args );
				$page     = is_wp_error( $response ) ? [] : json_decode( wp_remote_retrieve_body( $response ), true );
				$template = $page['patterns'][0] ?? [];
				if ( $id === absint( $template['ID'] ?? 0 ) && is_string( $template['original_content'] ?? null ) ) {
					$source = $template['original_content'];
				}
			}

			if ( '' === $source ) {
				// The library may have changed since the list was cached: the next try reads it again.
				delete_transient( $listKey );
				wp_send_json_error( __( 'This template could not be loaded from the Template Library. Close the library, open it again and import the template once more.', 'b-blocks' ) );
			}

			$content = self::without_unknown_blocks( Image::without_outside_files( Sanitize::blocks( $source ) ) );

			// Sideloading copies the template's images into the media library, so it is limited to users who may
			// upload. What is not copied is replaced: an imported template loads nothing from the template server.
			$data = current_user_can( 'upload_files' ) ? Image::instance()->maybe_import_images( $content ) : $content;
			// Checked again, for the steps above changed it. Without markup the window would insert its own copy.
			$data = Sanitize::blocks( Image::without_template_server( $data ) );
			if ( '' === $data ) {
				wp_send_json_error( __( 'This template was not imported, because it holds code that bBlocks cannot check.', 'b-blocks' ) );
			}
			wp_send_json_success( $data );
		} catch ( \Throwable $th ) {
			wp_send_json_error( __( 'The template could not be imported. Please try again.', 'b-blocks' ) );
		}
	}

	/**
	 * Favorite template IDs of the current user, as { patterns: [...ids], pages: [...ids] }, in the user's
	 * bblocks_template_favorites meta. Saves when a favorites JSON payload is posted, then returns the current list.
	 * Until a user saves their own list, they see the site-wide list older versions kept (the bblocksFavoritesTemplates
	 * option, which stays as it is): one user's change no longer replaces everyone else's.
	 */
	public function bblocks_template_favorites(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bblocks_templates' )){
			wp_send_json_error( __( 'Invalid Request', 'b-blocks' ) );
		}

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( __( 'Unauthorized', 'b-blocks' ) );
		}

		// Fixed for b-blocks: the component also posts a prefix, which must not pick another key.
		$userId = get_current_user_id();

		if ( isset( $_POST['favorites'] ) ) {
			// Lists of template IDs, sent as JSON: plain text first, then whole numbers only.
			$raw = json_decode( sanitize_text_field( wp_unslash( $_POST['favorites'] ) ), true );
			$raw = is_array( $raw ) ? $raw : [];

			$favorites = [
				'patterns' => array_values( array_unique( array_map( 'absint', (array) ( $raw['patterns'] ?? [] ) ) ) ),
				'pages'    => array_values( array_unique( array_map( 'absint', (array) ( $raw['pages'] ?? [] ) ) ) ),
			];

			update_user_meta( $userId, 'bblocks_template_favorites', $favorites );
		}

		$favorites = get_user_meta( $userId, 'bblocks_template_favorites', true );
		wp_send_json_success( is_array( $favorites ) ? $favorites : get_option( 'bblocksFavoritesTemplates', [ 'patterns' => [], 'pages' => [] ] ) );
	}

	/**
	 * Connects (allow=1) or disconnects (allow=0) the Template Library. Administrators only; Settings → Privacy
	 * has the same switch. Until it is connected, nothing is requested from the template server.
	 */
	public function bblocks_template_consent(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		if( !wp_verify_nonce( $nonce, 'bblocks_templates' )){
			wp_send_json_error( __( 'Invalid Request', 'b-blocks' ) );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( __( 'Only an administrator can connect the Template Library.', 'b-blocks' ) );
		}

		\BBlocksSettings::update( [ 'template_consent' => '1' === sanitize_text_field( wp_unslash( $_POST['allow'] ?? '' ) ) ] );

		wp_send_json_success( [ 'granted' => \BBlocksSettings::templateConsent() ] );
	}

	/**
	 * A few templates also use a bBlocks block this plugin does not have; the editor would show "Your site doesn't
	 * include support for this block". That block is left out, and the blocks inside it stay. A block turned off in
	 * the dashboard stays too: it works again once it is turned on.
	 */
	private static function without_unknown_blocks( $content ) {
		$disabled = BlocksList::disabled();

		return (string) preg_replace_callback(
			'#<!-- /?wp:(b-blocks/[a-z0-9-]+)\s.*?-->#s',
			static function ( $match ) use ( $disabled ) {
				return \WP_Block_Type_Registry::get_instance()->is_registered( $match[1] ) || in_array( $match[1], $disabled, true ) ? $match[0] : '';
			},
			(string) $content
		);
	}

	/**
	 * Ends the request unless an administrator connected the Template Library, so nothing reaches the template server.
	 * Every request that does is sent with a User-Agent that names only the plugin (WordPress's default carries the site address).
	 */
	private static function require_consent() {
		if ( ! \BBlocksSettings::templateConsent() ) {
			wp_send_json_error( __( 'The Template Library is not connected.', 'b-blocks' ) );
		}
	}

	/**
	 * A request to the pattern library. When it cannot be reached, the next ones fail at once for 30 seconds, so the
	 * window does not wait up to 20 seconds for each of them.
	 */
	private static function request( $url, $args ) {
		$error = get_transient( 'bblocks_tpl_down' );
		if ( $error ) {
			return new \WP_Error( 'bblocks_tpl_down', $error );
		}

		$response = wp_remote_get( $url, $args );
		if ( is_wp_error( $response ) ) {
			set_transient( 'bblocks_tpl_down', $response->get_error_message(), 30 );
		}

		return $response;
	}

	/**
	 * Base URL of the pattern library. Filterable so a local copy of the library can be used while developing.
	 *
	 * @return string
	 */
	private static function api_base() {
		return untrailingslashit( apply_filters( 'b_blocks_templates_api_base', 'https://templates.bplugins.com' ) );
	}

}
new Templates();