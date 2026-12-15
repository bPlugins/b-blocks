<?php
/**
 * Login & Register forms: account options (the form's Account Options panel).
 *
 *   - Register: log the new user in right after registering (registerOptions.autoLogin).
 *   - Login: a "Forgot password?" link (loginOptions.forgotPassword), printed by render.php in
 *     data-auth and shown by AuthFields.js; WordPress' own lost-password screen sends the email.
 *
 * Every option is off by default: existing forms are not affected.
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'BBlocksFormAuthOptions' ) ) {

	class BBlocksFormAuthOptions {

		public function __construct() {
			// After the emails are queued (RegisterMail, priority 10).
			add_action( 'b_blocks_form_registered', [ __CLASS__, 'auto_login' ], 20, 3 );
		}

		/**
		 * Logs the new user in when the form asks for it. The AJAX answer stays the same; the
		 * form's existing redirect then happens as before, now as a logged-in user.
		 */
		public static function auto_login( $user_id, $payload, $attributes ) {
			$options = (array) ( $attributes['registerOptions'] ?? [] );
			if ( empty( $options['autoLogin'] ) ) {
				return;
			}
			$user = get_userdata( (int) $user_id );
			if ( ! $user ) {
				return;
			}
			wp_set_current_user( $user->ID );
			wp_set_auth_cookie( $user->ID, false, is_ssl() );
			/** Fires like a normal login, so other plugins (security, analytics) see it. */
			do_action( 'wp_login', $user->user_login, $user );
		}

		/** The "Forgot password?" link of a Login form for data-auth, or null when it is off. */
		public static function forgot_link( $attributes ) {
			$forgot = (array) ( $attributes['loginOptions']['forgotPassword'] ?? [] );
			if ( 'login' !== ( $attributes['form']['formType'] ?? '' ) || empty( $forgot['show'] ) ) {
				return null;
			}
			$back = is_singular() ? get_permalink() : home_url( '/' );
			return [
				'url'   => esc_url_raw( wp_lostpassword_url( $back ) ),
				'text'  => '' !== trim( (string) ( $forgot['text'] ?? '' ) ) ? sanitize_text_field( $forgot['text'] ) : __( 'Forgot password?', 'b-blocks' ),
				'color' => preg_match( '/^[#a-z0-9(),.%\s_-]{1,80}$/i', (string) ( $forgot['color'] ?? '' ) ) ? (string) $forgot['color'] : '', // hex, rgb(a), hsl(a), a name or var(--…)
			];
		}
	}

	new BBlocksFormAuthOptions();
}
