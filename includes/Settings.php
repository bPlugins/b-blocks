<?php
/**
 * The settings that decide whether bBlocks may contact another server (bBlocks → Settings → Privacy).
 * Both are off until an administrator turns them on (WordPress.org guideline 7: no request to another
 * server without consent).
 *
 * - google_fonts: a font chosen in a block's Typography settings loads from Google Fonts
 *   (RegisterBlocks.php and EnqueueScripts.php pass it to the scripts), and Performance → Fonts →
 *   "Host Google Fonts locally" may download those fonts (Performance.php).
 * - template_consent: the Template Library may load templates from templates.bplugins.com.
 * - delete_data: deleting the plugin from the Plugins screen also deletes its data (the Danger Zone on
 *   the same page; uninstall.php does the deleting). Off: everything is kept.
 *
 * Stored together in the bBlocksSettings option, which is deleted with the plugin's data.
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'BBlocksSettings' ) ) {

	class BBlocksSettings {

		const OPTION = 'bBlocksSettings';

		public function __construct() {
			add_action( 'rest_api_init', [ $this, 'register_routes' ] );
			add_action( 'wp_ajax_bblocks_save_uninstall_option', [ $this, 'save_uninstall_option' ] );
		}

		/** The flags, false until an administrator turned them on. */
		public static function get() {
			$stored = get_option( self::OPTION, [] );
			$stored = is_array( $stored ) ? $stored : [];

			return [
				'google_fonts'     => ! empty( $stored['google_fonts'] ),
				'template_consent' => ! empty( $stored['template_consent'] ),
				'delete_data'      => ! empty( $stored['delete_data'] ),
			];
		}

		/** Stores the flags given (google_fonts, template_consent, delete_data); other keys are ignored. */
		public static function update( $values ) {
			$settings = self::get();
			foreach ( array_keys( $settings ) as $key ) {
				if ( isset( $values[ $key ] ) ) {
					$settings[ $key ] = (bool) $values[ $key ];
				}
			}
			// Autoloaded: every page with a bBlocks block reads google_fonts.
			return update_option( self::OPTION, $settings, true );
		}

		/** Whether an administrator allowed fonts to load from Google Fonts. */
		public static function googleFonts() {
			return self::get()['google_fonts'];
		}

		/** Whether an administrator connected the Template Library to templates.bplugins.com. */
		public static function templateConsent() {
			return self::get()['template_consent'];
		}

		/** Settings → Privacy reads and saves the flags here: administrators only. */
		public function register_routes() {
			$admin = fn() => current_user_can( 'manage_options' );

			register_rest_route( 'b-blocks/v1', '/settings', [
				[
					'methods'             => 'GET',
					'callback'            => fn() => new WP_REST_Response( self::get() ),
					'permission_callback' => $admin,
				],
				[
					'methods'             => 'POST',
					'callback'            => [ $this, 'save' ],
					'permission_callback' => $admin,
					'args'                => [
						'google_fonts'     => [ 'type' => 'boolean' ],
						'template_consent' => [ 'type' => 'boolean' ],
					],
				],
			] );
		}

		/**
		 * Danger Zone switch (bpl-tools Admin/Settings): delete the plugin's data when it is deleted.
		 * Saved over admin-ajax because the bpl-tools component posts there; the REST route above never
		 * touches it.
		 */
		public function save_uninstall_option() {
			check_ajax_referer( 'bblocks_uninstall_option', 'nonce' );

			if ( ! current_user_can( 'manage_options' ) ) {
				wp_send_json_error( __( 'Permission denied.', 'b-blocks' ), 403 );
			}

			$enabled = isset( $_POST['enabled'] ) && 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );

			self::update( [ 'delete_data' => $enabled ] );

			wp_send_json_success( [
				'enabled' => $enabled,
				'message' => $enabled
					? __( 'All bBlocks data will be deleted when the plugin is deleted.', 'b-blocks' )
					: __( 'bBlocks data will be kept when the plugin is deleted.', 'b-blocks' ),
			] );
		}

		public function save( WP_REST_Request $request ) {
			self::update( [
				'google_fonts'     => $request->get_param( 'google_fonts' ),
				'template_consent' => $request->get_param( 'template_consent' ),
			] );

			return new WP_REST_Response( self::get() );
		}
	}
	new BBlocksSettings();
}
