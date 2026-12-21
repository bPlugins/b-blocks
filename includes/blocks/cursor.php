<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BBlocksCustomCursor{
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
			'sanitize_callback' => 'sanitize_text_field',
		] );
	}

	function bBlocksTheContent( $content ){
		$id = get_the_ID();
		$postMeta = get_post_meta( $id, 'bBlocksCursorData', true );

		if( !$postMeta ){
			return $content;
		}

		// This post has its own cursor: load the cursor here even when no site-wide cursor is set.
		wp_enqueue_script( 'bBlocks-cursor' );
		wp_enqueue_style( 'bBlocks-cursor' );

		return $content . '<div id="bBlocksCursorData" data-cursor="'. esc_attr( $postMeta ) .'"></div>';
	}

	public function bBlocks_cursor_data_settings(){

		// Saved from the dashboard's Custom Cursor page only.
		if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['nonce'] ?? '' ) ), 'bblocks_dashboard' ) ) {
			wp_send_json_error( 'invalid request' );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( 'Unauthorized' );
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
			wp_send_json_error('invalid request');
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
		if ( is_admin() || ! empty( $settings ) ) {
			wp_enqueue_script( 'bBlocks-cursor' );
			wp_enqueue_style( 'bBlocks-cursor' );
		}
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
		$asset = $this->asset( 'settings' );
		wp_enqueue_script('bBlocks-cursor-settings', B_BLOCKS_DIR_URL . 'build/cursor/settings.js', $asset['dependencies'], $asset['version'], true);
		wp_set_script_translations( 'bBlocks-cursor-settings', 'b-blocks', B_BLOCKS_DIR_PATH . 'languages' );
		wp_enqueue_style("bBlocks-cursor-settings", B_BLOCKS_DIR_URL . 'build/cursor/settings.css', array(), $asset['version']);
	}
}
new BBlocksCustomCursor();	
