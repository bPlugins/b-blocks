<?php
/**
 * Transient-based per-IP rate limiter for public optin AJAX endpoints.
 *
 * Shared by the Newsletter Optin and Popup Optin AJAX handlers. Caps
 * unauthenticated (and authenticated) submissions to a configurable number of
 * requests within a rolling time window, keyed by hashed IP address.
 *
 * Usage (inside an AJAX handler, after nonce verification):
 *
 *   BBlocksOptinRateLimit::check( 'bb_po' );  // sends JSON error and exits if over limit
 *
 * The implementation uses WordPress transients so it works on any host without
 * requiring Redis, APCu, or a custom DB table. Transient keys are prefixed and
 * hashed so they never expose the raw IP address in the options table.
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'BBlocksOptinRateLimit' ) ) {

	class BBlocksOptinRateLimit {

		/**
		 * Maximum submissions allowed per IP within the time window.
		 */
		const MAX_HITS = 5;

		/**
		 * Length of the rolling window in seconds.
		 */
		const WINDOW_SECONDS = 60;

		/**
		 * Check the rate limit for the current request IP.
		 *
		 * Increments the counter for the given endpoint prefix. If the counter
		 * exceeds MAX_HITS within WINDOW_SECONDS it calls wp_send_json_error()
		 * and terminates the request (consistent with how nonce failures are
		 * handled in our handlers).
		 *
		 * @param string $prefix Short namespace token to separate counters per
		 *                        endpoint, e.g. 'bb_po' or 'bb_no'.
		 */
		public static function check( $prefix ) {
			$ip  = self::get_ip();
			$key = 'bblocks_rl_' . sanitize_key( $prefix ) . '_' . md5( $ip );

			$hits = (int) get_transient( $key );

			if ( $hits >= self::MAX_HITS ) {
				wp_send_json_error(
					[ 'message' => __( 'Too many requests. Please wait a moment and try again.', 'b-blocks' ) ],
					429
				);
			}

			// Increment. First hit also sets the expiry window.
			if ( 0 === $hits ) {
				set_transient( $key, 1, self::WINDOW_SECONDS );
			} else {
				// get_transient returned an existing value; update in place.
				// We intentionally do not refresh the expiry on subsequent
				// hits so the window is rolling from the *first* request.
				set_transient( $key, $hits + 1, self::WINDOW_SECONDS );
			}
		}

		/**
		 * Same counter as check(), for REST callbacks: returns true when the current IP is over the
		 * limit instead of sending a JSON response and exiting (REST must return a response object).
		 *
		 * @param string $prefix Short namespace token, e.g. 'bb_form'.
		 * @return bool
		 */
		public static function exceeded( $prefix ) {
			$key  = 'bblocks_rl_' . sanitize_key( $prefix ) . '_' . md5( self::get_ip() );
			$hits = (int) get_transient( $key );

			if ( $hits >= self::MAX_HITS ) {
				return true;
			}

			set_transient( $key, $hits + 1, self::WINDOW_SECONDS );
			return false;
		}

		/**
		 * The visitor's IP address for the rate limit: REMOTE_ADDR, the address the request really came from.
		 * Headers such as X-Forwarded-For or CF-Connecting-IP are not read: any visitor can send them, and a
		 * new made-up address each time would skip the limit. A site behind a proxy (a load balancer,
		 * Cloudflare without its real-IP module) can return the forwarded address with the filter.
		 *
		 * @return string A valid IP string, or '0.0.0.0' as a safe fallback.
		 */
		private static function get_ip() {
			$ip = filter_var( wp_unslash( $_SERVER['REMOTE_ADDR'] ?? '' ), FILTER_VALIDATE_IP ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- validated as an IP address.
			/**
			 * The visitor IP used by the bBlocks rate limits (newsletter sign-ups, Instagram feed).
			 *
			 * @param string $ip REMOTE_ADDR, or '0.0.0.0'.
			 */
			$ip = filter_var( apply_filters( 'b_blocks_client_ip', $ip ? $ip : '0.0.0.0' ), FILTER_VALIDATE_IP );
			return $ip ? $ip : '0.0.0.0';
		}
	}
}
