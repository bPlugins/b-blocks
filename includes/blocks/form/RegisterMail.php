<?php
/**
 * Register form: the emails set in the block's Email Options panel.
 *
 *   - User tab: a welcome email to the new user.
 *   - Admin tab: a notification to the site admin (or the address set in the panel).
 *
 * "WordPress Default" sends a built-in welcome to the user (no password, links to log in and to set
 * a new password) and WordPress' own new-user notification to the admin. "Custom" sends the panel's
 * subject and message with [tags]. A password is never sent, whatever a template says.
 *
 * Runs on b_blocks_form_registered (FormHandler::register_user, after the user was created) and
 * sends after the visitor got the answer: an email failure never changes the registration.
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( 'BBlocksFormRegisterMail' ) ) {

	class BBlocksFormRegisterMail {

		public function __construct() {
			add_action( 'b_blocks_form_registered', [ __CLASS__, 'queue' ], 10, 3 );
		}

		/** Sends after the response where the server allows it (BBlocksFormIntegrations::later). */
		public static function queue( $user_id, $payload, $attributes ) {
			$job = function () use ( $user_id, $attributes ) {
				// Nothing may reach the output: the JSON answer is already (being) sent.
				ob_start();
				try {
					self::send_all( (int) $user_id, (array) $attributes );
				} catch ( \Throwable $e ) {
					if ( defined( 'WP_DEBUG' ) && WP_DEBUG && defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
						error_log( 'bBlocks register email: ' . $e->getMessage() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
					}
				}
				ob_end_clean();
			};
			if ( class_exists( 'BBlocksFormIntegrations' ) ) {
				BBlocksFormIntegrations::later( $job );
			} else {
				$job();
			}
		}

		/** Email Options of the form, with the block's defaults where the saved block has none. */
		public static function options( $attributes ) {
			$type = WP_Block_Type_Registry::get_instance()->get_registered( 'b-blocks/form-builder' );
			$all  = $type ? $type->prepare_attributes_for_render( $attributes ) : $attributes;
			return (array) ( $all['emailOptions'] ?? [] );
		}

		public static function send_all( $user_id, $attributes ) {
			$user = get_userdata( $user_id );
			if ( ! $user ) {
				return;
			}
			$options = self::options( $attributes );
			foreach ( [ 'user', 'admin' ] as $which ) {
				/**
				 * Whether to send the registration email to the user or the admin.
				 *
				 * @param bool   $send       Default true.
				 * @param string $which      'user' | 'admin'.
				 * @param int    $user_id    The new user.
				 * @param array  $attributes Saved attributes of the Register form.
				 */
				if ( ! apply_filters( 'b_blocks_register_send_email', true, $which, $user_id, $attributes ) ) {
					continue;
				}
				$opt = (array) ( $options[ $which ] ?? [] );
				if ( 'custom' === ( $opt['type'] ?? 'default' ) ) {
					self::send_custom( $which, $opt, $user );
				} elseif ( 'user' === $which ) {
					self::send_welcome( $user );
				} else {
					self::send_core_admin( $opt, $user );
				}
			}
		}

		/* =================================================================
		 * Recipients, tags, headers
		 * ================================================================= */

		/** Admin tab recipients: the panel's address(es), else the site admin email. */
		public static function admin_recipients( $opt ) {
			$list = array_values( array_filter( array_map( fn( $e ) => sanitize_email( trim( $e ) ), explode( ',', (string) ( $opt['email'] ?? '' ) ) ), 'is_email' ) );
			return $list ? $list : [ get_option( 'admin_email' ) ];
		}

		private static function header_safe( $value ) {
			return trim( str_replace( [ "\r", "\n" ], ' ', (string) $value ) );
		}

		/** Values of the [tags]; links only when the template uses them. */
		private static function tags( $user, $which, $template ) {
			$tags = [
				'username'     => $user->user_login,
				'email'        => $user->user_email,
				'first_name'   => $user->first_name,
				'last_name'    => $user->last_name,
				'display_name' => $user->display_name,
				'user_url'     => $user->user_url,
				'site_name'    => wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES ),
				'site_url'     => home_url( '/' ),
				'login_url'    => wp_login_url(),
				// A password is never sent by email, whatever a saved template says.
				'password'     => __( '(the password you chose)', 'b-blocks' ),
			];
			if ( 'user' === $which && false !== strpos( $template, '[reset_password_url]' ) ) {
				$key                        = get_password_reset_key( $user );
				$tags['reset_password_url'] = is_wp_error( $key ) ? wp_lostpassword_url() : network_site_url( 'wp-login.php?action=rp&key=' . $key . '&login=' . rawurlencode( $user->user_login ), 'login' );
			}
			if ( 'admin' === $which ) {
				$tags['user_edit_url'] = admin_url( 'user-edit.php?user_id=' . $user->ID );
			}
			/**
			 * More [tags] for the registration emails (Pro adds [verify_url] and [approve_url]).
			 *
			 * @param array   $tags  tag => value.
			 * @param WP_User $user  The new user.
			 * @param string  $which 'user' | 'admin'.
			 */
			$tags = (array) apply_filters( 'b_blocks_register_tags', $tags, $user, $which );
			// Extra fields of the Register form (saved as bblocks_<name> user meta).
			foreach ( get_user_meta( $user->ID ) as $key => $values ) {
				if ( 0 === strpos( $key, 'bblocks_' ) && is_scalar( $values[0] ?? null ) ) {
					$tags[ substr( $key, 8 ) ] = (string) $values[0];
				}
			}
			return $tags;
		}

		/** Unknown [tags] are removed from the author's template before any value goes in. */
		private static function fill( $template, $tags, $html ) {
			$known    = array_keys( $tags );
			$template = preg_replace_callback( '/\[([A-Za-z0-9_-]+)\]/', fn( $m ) => in_array( $m[1], $known, true ) ? $m[0] : '', (string) $template );
			foreach ( $tags as $tag => $value ) {
				// WordPress stores names HTML-encoded (&amp;): decoded for subjects and plain text.
				$safe     = $html ? ( preg_match( '/_url$/', $tag ) ? esc_url( $value ) : nl2br( esc_html( $value ) ) ) : html_entity_decode( (string) $value, ENT_QUOTES, 'UTF-8' );
				$template = str_replace( '[' . $tag . ']', $safe, $template );
			}
			return $template;
		}

		/** Plain text from an HTML template: paragraphs and line breaks become new lines. */
		private static function plain( $html ) {
			$text = preg_replace( [ '~<br\s*/?>~i', '~</p>\s*~i' ], [ "\n", "\n\n" ], (string) $html );
			return trim( html_entity_decode( wp_strip_all_tags( $text ), ENT_QUOTES, 'UTF-8' ) );
		}

		public static function headers( $html, $reply_to = '' ) {
			$headers  = [ 'Content-Type: ' . ( $html ? 'text/html' : 'text/plain' ) . '; charset=UTF-8' ];
			$settings = class_exists( 'BBlocksFormEntries' ) ? BBlocksFormEntries::settings() : [];
			if ( is_email( $settings['fromEmail'] ?? '' ) ) {
				$name      = str_replace( '"', '', self::header_safe( wp_strip_all_tags( $settings['fromName'] ?? '' ) ) );
				$headers[] = 'From: ' . ( '' !== $name ? '"' . $name . '" <' . $settings['fromEmail'] . '>' : $settings['fromEmail'] );
			}
			if ( is_email( $reply_to ) ) {
				$headers[] = 'Reply-To: ' . self::header_safe( $reply_to );
			}
			return $headers;
		}

		/** wp_mail with a failure log (listener added before sending) and the b_blocks_register_email filter. */
		public static function mail( $which, $user, $to, $subject, $message, $headers ) {
			/**
			 * The registration email before it is sent.
			 *
			 * @param array  $mail    [ to, subject, message, headers ].
			 * @param string $which   'user' | 'admin'.
			 * @param int    $user_id The new user.
			 */
			$mail = apply_filters( 'b_blocks_register_email', [ 'to' => $to, 'subject' => self::header_safe( $subject ), 'message' => $message, 'headers' => $headers ], $which, $user->ID );
			if ( empty( $mail['to'] ) ) {
				return false;
			}
			$failed = function ( $error ) use ( $which ) {
				if ( defined( 'WP_DEBUG' ) && WP_DEBUG && defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
					error_log( 'bBlocks register email (' . $which . ') failed - ' . $error->get_error_message() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
				}
			};
			add_action( 'wp_mail_failed', $failed );
			$sent = wp_mail( $mail['to'], $mail['subject'], $mail['message'], $mail['headers'] );
			remove_action( 'wp_mail_failed', $failed );
			return $sent;
		}

		/* =================================================================
		 * The three kinds of email
		 * ================================================================= */

		/** Custom (panel subject and message with [tags]), HTML or plain text. */
		private static function send_custom( $which, $opt, $user ) {
			$html     = 'plain' !== strtolower( (string) ( $opt['messageType'] ?? 'html' ) );
			$template = (string) ( $opt['mail']['message'] ?? '' );
			// Forms saved with the first default text (a placeholder site name and a localhost link): the current default.
			$old = [
				'user'  => '<p>Thank you for registering on gutenberg plugin development!</p> <p>Username: [username]</p> <p>Password: [password]</p> <p>Please click the following address to login to your account:</p>',
				'admin' => '<p>New user registration on your site gutenberg plugin development</p> <p>Username: [username]</p> <p>Email: [email]</p>',
			];
			if ( trim( preg_replace( [ '~<p>http://\S+ ?</p>~', '/\s+/' ], [ '', ' ' ], trim( $template ) ) ) === $old[ $which ] ) {
				$type     = WP_Block_Type_Registry::get_instance()->get_registered( 'b-blocks/form-builder' );
				$template = (string) ( $type->attributes['emailOptions']['default'][ $which ]['mail']['message'] ?? $template );
			}
			// Subject and message still at their block default (saved in English) are sent translated. Messages are
			// compared without the white space between tags (saved defaults keep their line breaks).
			$defaults = [
				'Thank you for registering' => __( 'Thank you for registering', 'b-blocks' ),
				'New User Registration'     => __( 'New User Registration', 'b-blocks' ),
				'<p>Thank you for registering on [site_name]!</p><p>Username: [username]</p><p>You can log in to your account here:</p><p><a href="[login_url]">[login_url]</a></p>' => __( '<p>Thank you for registering on [site_name]!</p><p>Username: [username]</p><p>You can log in to your account here:</p><p><a href="[login_url]">[login_url]</a></p>', 'b-blocks' ),
				'<p>New user registration on your site [site_name]</p><p>Username: [username]</p><p>Email: [email]</p>' => __( '<p>New user registration on your site [site_name]</p><p>Username: [username]</p><p>Email: [email]</p>', 'b-blocks' ),
			];
			$template = $defaults[ preg_replace( '/>\s+</', '><', trim( $template ) ) ] ?? $template;
			$subject  = (string) ( $opt['mail']['subject'] ?? '' );
			$subject  = $defaults[ $subject ] ?? $subject;
			$tags     = self::tags( $user, $which, $template . ' ' . $subject );
			$subject  = self::fill( wp_strip_all_tags( $subject ), $tags, false );
			$message  = $html ? self::fill( wp_kses_post( $template ), $tags, true ) : self::fill( self::plain( $template ), $tags, false );
			$to       = 'user' === $which ? $user->user_email : self::admin_recipients( $opt );
			self::mail( $which, $user, $to, $subject, $message, self::headers( $html, 'admin' === $which ? $user->user_email : '' ) );
		}

		/** WordPress Default, user tab: a short welcome without the password. */
		private static function send_welcome( $user ) {
			$site = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
			/* translators: %s: site name. */
			$subject = sprintf( __( 'Welcome to %s', 'b-blocks' ), $site );
			$lines   = [
				/* translators: %s: the user's display name. */
				sprintf( __( 'Hi %s,', 'b-blocks' ), $user->display_name ),
				/* translators: %s: site name. */
				sprintf( __( 'Your account on %s is ready.', 'b-blocks' ), $site ),
				/* translators: %s: username. */
				sprintf( __( 'Username: %s', 'b-blocks' ), $user->user_login ),
			];
			$message  = '<p>' . implode( '</p><p>', array_map( 'esc_html', $lines ) ) . '</p>';
			$message .= '<p><a href="' . esc_url( wp_login_url() ) . '">' . esc_html__( 'Log in', 'b-blocks' ) . '</a> · <a href="' . esc_url( wp_lostpassword_url() ) . '">' . esc_html__( 'Forgot your password?', 'b-blocks' ) . '</a></p>';
			self::mail( 'user', $user, $user->user_email, $subject, $message, self::headers( true ) );
		}

		/** WordPress Default, admin tab: WordPress' own new-user notification, to the panel's recipients. */
		private static function send_core_admin( $opt, $user ) {
			$to     = self::admin_recipients( $opt );
			$adjust = function ( $mail ) use ( $to, $user ) {
				$mail['to'] = $to;
				// Same sender as the other bBlocks mails (Settings → Forms); WordPress' text is plain.
				if ( empty( $mail['headers'] ) ) {
					$mail['headers'] = self::headers( false );
				}
				$mail       = apply_filters( 'b_blocks_register_email', $mail, 'admin', $user->ID );
				return $mail;
			};
			add_filter( 'wp_new_user_notification_email_admin', $adjust );
			$failed = function ( $error ) {
				if ( defined( 'WP_DEBUG' ) && WP_DEBUG && defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
					error_log( 'bBlocks register email (admin) failed - ' . $error->get_error_message() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
				}
			};
			add_action( 'wp_mail_failed', $failed );
			wp_new_user_notification( $user->ID, null, 'admin' );
			remove_action( 'wp_mail_failed', $failed );
			remove_filter( 'wp_new_user_notification_email_admin', $adjust );
		}
	}

	new BBlocksFormRegisterMail();
}
