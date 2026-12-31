<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BBlocksCustomCursor{
	/** The cursor settings printed on this page: TypedMarkup.php takes out any other element that has them. */
	public static $printed = '';

	function __construct(){
		add_action( 'init', [ $this, 'bBlocksRegisterPostMeta' ] );
		add_action( 'the_content', [ $this, 'bBlocksTheContent' ] );
		add_action("enqueue_block_assets",array( $this, 'bBlocksEnqueueBlockAssets'));
		add_action("enqueue_block_editor_assets",array( $this, 'bBlocksEnqueueBlockEditorAssets' ));
		add_action('wp_ajax_bBlocks_cursor_data_settings', [$this, 'bBlocks_cursor_data_settings']);
		add_action('wp_ajax_bBlocks_get_cursor_data_settings', [$this, 'bBlocks_get_cursor_data_settings']);
		add_action('wp_ajax_nopriv_bBlocks_get_cursor_data_settings', [$this, 'bBlocks_get_cursor_data_settings']);
	}

	function bBlocksRegisterPostMeta(){
		register_post_meta( '', 'bBlocksCursorData', [
			'show_in_rest' => true,
			'single' => true,
			'type' => 'string',
			'sanitize_callback' => [ $this, 'bBlocksSanitizeCursorData' ],
		] );
	}

	/**
	 * A post's own cursor, a JSON string. Its cursor image must be on this site when the user may not post unfiltered
	 * HTML: an image on another server would let the author see who visits the page.
	 */
	function bBlocksSanitizeCursorData( $value ){
		$value = sanitize_text_field( $value );
		$data  = json_decode( $value, true );

		// Only what the Cursor panel saves: a JSON object.
		if ( ! is_array( $data ) ) {
			return '';
		}

		if ( empty( $data['shape']['customImg'] ) || ! is_array( $data['shape']['customImg'] ) || current_user_can( 'unfiltered_html' ) ) {
			return $value;
		}

		$hosts = array_filter( [ wp_parse_url( home_url(), PHP_URL_HOST ), wp_parse_url( site_url(), PHP_URL_HOST ), wp_parse_url( wp_get_upload_dir()['baseurl'], PHP_URL_HOST ) ] );
		foreach ( [ 'url', 'img' ] as $key ) {
			$image = $data['shape']['customImg'][ $key ] ?? '';
			if ( ! $image ) {
				continue;
			}
			// It goes into cursor: url(…), so a character that could end the url() is refused too.
			$own = is_string( $image ) && ! preg_match( '/[\s()\'"\\\\]/', $image )
				&& ( preg_match( '#^/(?!/)#', $image ) || in_array( wp_parse_url( $image, PHP_URL_HOST ), $hosts, true ) || attachment_url_to_postid( $image ) );
			if ( ! $own ) {
				$data['shape']['customImg'][ $key ] = '';
				$value = wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
			}
		}

		return $value;
	}

	function bBlocksTheContent( $content ){
		$id = get_the_ID();
		$postMeta = get_post_meta( $id, 'bBlocksCursorData', true );

		// Only on the post's own page: a list of posts would print one per post.
		if( !$postMeta || !is_singular() || get_queried_object_id() !== $id ){
			return $content;
		}

		// Text in it that looks like a shortcode stays text: WordPress runs shortcodes on the page after this.
		$cursor = is_string( $postMeta ) ? json_decode( $postMeta, true ) : null;
		if ( ! is_array( $cursor ) || ! $cursor ) {
			return $content;
		}
		self::$printed = \BBlocks\Inc\Sanitize::json( $cursor, 0, false );

		// This post has its own cursor: load the cursor here even when no site-wide cursor is set.
		wp_enqueue_script( 'bBlocks-cursor' );
		wp_enqueue_style( 'bBlocks-cursor' );

		return $content . '<div id="bBlocksCursorData" data-cursor="'. esc_attr( self::$printed ) .'"></div>';
	}

	public function bBlocks_cursor_data_settings(){

		// Saved from the dashboard's Custom Cursor page only.
		if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['nonce'] ?? '' ) ), 'bblocks_dashboard' ) ) {
			wp_send_json_error( __( 'invalid request', 'b-blocks' ) );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( __( 'Unauthorized', 'b-blocks' ) );
		}

		$data = json_decode( sanitize_text_field( wp_unslash( $_POST['bBlocksCustomCursor'] ?? '' ) ), true );

		if( ! is_array( $data ) || ! $data ){
			$data = get_option('bBlocks_custom_cursor_settings', []);
			wp_send_json_success($data);
		}

		// Only the settings the Custom Cursor page has; every text value is sanitized again after decoding.
		$data = map_deep( array_intersect_key( $data, array_flip( [ 'source', 'shape', 'effect', 'enableCursor' ] ) ), function ( $value ) {
			return is_string( $value ) ? sanitize_text_field( $value ) : $value;
		} );

		update_option('bBlocks_custom_cursor_settings', $data);
		
		wp_send_json_success($data);

	}

	public function bBlocks_get_cursor_data_settings(){
		// Read by the cursor on the site and in the editor (bblocks_cursor) and by the dashboard's playground.
		$nonce = sanitize_text_field( wp_unslash( $_POST['nonce'] ?? '' ) );
		if ( ! wp_verify_nonce( $nonce, 'bblocks_cursor' ) && ! wp_verify_nonce( $nonce, 'bblocks_dashboard' ) ) {
			wp_send_json_error(__( 'invalid request', 'b-blocks' ));
		}

		$data = get_option('bBlocks_custom_cursor_settings', []);
		wp_send_json_success($data);
		

	}

	public function bBlocksEnqueueBlockAssets() {
		// Dependencies and version from the build's asset file; wp-util is added for wp.ajax.
		$asset = $this->asset( 'cursor' );
		wp_register_script( 'bBlocks-cursor', B_BLOCKS_DIR_URL . 'build/cursor/cursor.js', array_merge( $asset['dependencies'], array( 'wp-util' ) ), $asset['version'], true );
		wp_register_style( 'bBlocks-cursor', B_BLOCKS_DIR_URL . 'build/cursor/cursor.css', array(), $asset['version'] );

		$settings = get_option( 'bBlocks_custom_cursor_settings', [] );

		// The site-wide settings go into the page, so visitors send no admin-ajax request for them.
		wp_localize_script( 'bBlocks-cursor', 'bBlocksCursorDataConfig', array(
			'ajax_url' => admin_url( 'admin-ajax.php' ),
			'nonce' => wp_create_nonce('bblocks_cursor'),
			'dirUrl' => B_BLOCKS_DIR_URL,
			'settings' => is_array( $settings ) ? $settings : [],
		));

		// On the site only when a site-wide cursor is set (a post with its own cursor loads it in bBlocksTheContent);
		// in the editor always, for the cursor preview.
		if ( is_admin() || $this->isCursorSet( $settings ) ) {
			wp_enqueue_script( 'bBlocks-cursor' );
			wp_enqueue_style( 'bBlocks-cursor' );
		}
	}
	
	/** "Default" saves its settings too: only a shape, an image or a click effect needs the cursor's files. */
	private function isCursorSet( $settings ) {
		if ( ! is_array( $settings ) ) {
			return false;
		}

		$source = $settings['source'] ?? '';
		$shape  = isset( $settings['shape'] ) && is_array( $settings['shape'] ) ? $settings['shape'] : [];

		return ! empty( $settings['effect']['type'] )
			|| ( 'shape' === $source && ( ! empty( $shape['type'] ) || false === ( $settings['enableCursor'] ?? true ) ) )
			|| ( 'predefined' === $source && ! empty( $shape['customImg']['img'] ) )
			|| ( 'customUrl' === $source && ! empty( $shape['customImg']['url'] ) );
	}

	/**
	 * The build's asset file for build/cursor/<name>.js: [ 'dependencies' => [...], 'version' => '...' ].
	 */
	private function asset( $name ) {
		$file  = B_BLOCKS_DIR_PATH . 'build/cursor/' . $name . '.asset.php';
		$asset = file_exists( $file ) ? require $file : array();

		return array(
			'dependencies' => isset( $asset['dependencies'] ) && is_array( $asset['dependencies'] ) ? $asset['dependencies'] : array(),
			'version'      => isset( $asset['version'] ) ? $asset['version'] : B_BLOCKS_VERSION,
		);
	}

	function bBlocksEnqueueBlockEditorAssets(){
		// The cursor panel belongs to a post. The Widgets screen and the Customizer have none, and WordPress warns when a
		// script that needs wp-editor loads there.
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( is_customize_preview() || ( $screen && in_array( $screen->base, [ 'widgets', 'customize' ], true ) ) ) {
			return;
		}

		$asset = $this->asset( 'settings' );
		wp_enqueue_script('bBlocks-cursor-settings', B_BLOCKS_DIR_URL . 'build/cursor/settings.js', $asset['dependencies'], $asset['version'], true);
		wp_set_script_translations( 'bBlocks-cursor-settings', 'b-blocks', B_BLOCKS_DIR_PATH . 'languages' );
		wp_enqueue_style("bBlocks-cursor-settings", B_BLOCKS_DIR_URL . 'build/cursor/settings.css', array(), $asset['version']);
	}
}
new BBlocksCustomCursor();	
