<?php
/**
 * Login & Register forms: spam and abuse protection (the form's Security panel).
 *
 * Runs on the same AJAX action as FormHandler (wp_ajax_nopriv_bblocks_form_submit) at priority 1, so it
 * refuses a request before the existing handler runs, or returns and lets it run unchanged. It
 * never rewrites $_POST. Every option is off by default: existing forms are not affected.
 *
 *   Per form (the request names a saved form, as the Form block always does):
 *     honeypot, time check (signed token, ContactHandler), Turnstile / reCAPTCHA v3,
 *     Register: email-domain rules and a limit of new accounts per visitor per hour.
 *   For every bBlocks login on the site, once any Login form has it on:
 *     login lockout after failed attempts, and the per-visitor rate limit. The login action does
 *     not need a form, so a lockout tied to one form could be skipped by naming no form; the
 *     settings of all Login forms are kept in the bBlocksAuthGuard option (updated on save).
 *     Only forms by administrators, or in templates, set these site-wide rules; any other form's
 *     lockout counts for that form alone.
 *   A request that names no form (or a form on a page visitors cannot see):
 *     Login gets the honeypot, time check and captcha that every published Login form has (a bot gains
 *     nothing it could not get by naming the weakest real form); Register is refused.
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}


class BBlocksFormAuthGuard {

	const REGISTRY = 'bBlocksAuthGuard';

	/** Registry format; older registries are rebuilt once from saved content. */
	const REGISTRY_VERSION = 3;

	/** Throwaway-address services refused when "Block disposable addresses" is on (filterable). */
	const DISPOSABLE = [ 'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'sharklasers.com', '10minutemail.com', 'tempmail.com', 'temp-mail.org', 'tempail.com', 'yopmail.com', 'trashmail.com', 'getnada.com', 'dispostable.com', 'maildrop.cc', 'throwawaymail.com', 'fakeinbox.com', 'mailnesia.com', 'mintemail.com', 'emailondeck.com', 'mohmal.com', 'moakt.com', 'burnermail.io', 'mail.tm', 'spamgourmet.com', 'mytemp.email', 'tempr.email' ];

	public function __construct() {
		add_action( 'wp_ajax_nopriv_bblocks_form_submit', [ $this, 'check' ], 1 );
		add_action( 'b_blocks_form_registered', [ __CLASS__, 'count_registration' ], 5, 3 );
		add_action( 'save_post', [ __CLASS__, 'index_post' ], 10, 2 );
		add_action( 'deleted_post', [ __CLASS__, 'forget_post' ] );
	}

	/** The Security settings of a form, with the block.json defaults filled in. */
	public static function settings( $attributes ) {
		$defaults = [
			'honeypot'      => false,
			'timeCheck'     => false,
			'rateLimit'     => false,
			'lockout'       => [ 'enabled' => false, 'attempts' => 5, 'minutes' => 15 ],
			'registerLimit' => [ 'enabled' => false, 'perHour' => 3 ],
			'emailDomains'  => [ 'allowed' => '', 'blocked' => '', 'disposable' => false ],
		];
		$saved = $attributes['authSecurity'] ?? [];
		$s     = is_array( $saved ) ? array_replace_recursive( $defaults, $saved ) : $defaults;
		// A cleared number box is saved as '': it means the default, not 1.
		foreach ( [ [ 'lockout', 'attempts' ], [ 'lockout', 'minutes' ], [ 'registerLimit', 'perHour' ] ] as list( $group, $key ) ) {
			if ( '' === ( $s[ $group ][ $key ] ?? '' ) ) {
				$s[ $group ][ $key ] = $defaults[ $group ][ $key ];
			}
		}
		return $s;
	}

	/** The visitor's address: the connection itself (a forwarded header can be set by anyone). */
	private static function ip() {
		$ip = filter_var( wp_unslash( $_SERVER['REMOTE_ADDR'] ?? '' ), FILTER_VALIDATE_IP ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		/**
		 * The visitor IP used for the login lockout and the registration limit. Sites behind a
		 * trusted proxy can return the forwarded address here.
		 */
		return (string) apply_filters( 'b_blocks_auth_client_ip', $ip ? $ip : '0.0.0.0' );
	}

	private static function refuse( $message, $code = '' ) {
		wp_send_json_error( '' !== $code ? [ 'message' => $message, 'errorCode' => $code ] : [ 'message' => $message ] );
	}

	/** Same answer as a bad nonce: nothing tells a bot which check failed. */
	private static function refuse_spam() {
		self::refuse( __( 'Something went wrong.', 'b-blocks' ) );
	}

	private static function post( $key ) {
		return sanitize_text_field( wp_unslash( $_POST[ $key ] ?? '' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- the nonce is checked by FormHandler right after; this only refuses.
	}

	/* =================================================================
	 * The checks (before FormHandler::b_form_submit)
	 * ================================================================= */

	public function check() {
		$type = $this->post( 'type' );
		if ( ! in_array( $type, [ 'login', 'register' ], true ) ) {
			return;
		}
		// The same lookup FormHandler uses (Helper::get_form_data: the page, the saved post, synced patterns,
		// template parts, the theme's templates). It reads only what this visitor may see (published posts,
		// templates; these requests are logged out), so a draft or private copy never lends weaker settings.
		$post_id = $this->post( 'current_post_id' );
		$data    = BBlocksFormHelper::get_form_data( $post_id, $this->post( 'formId' ), 'b-blocks/form-builder', absint( $this->post( 'page_id' ) ) );
		$attrs   = is_array( $data['attributes'] ?? null ) && $type === ( $data['attributes']['form']['formType'] ?? '' ) ? $data['attributes'] : [];
		$s       = self::settings( $attrs );

		// Register needs its form (FormHandler gives the same answer when it is missing).
		if ( 'register' === $type && ! $attrs ) {
			self::refuse_spam();
		}

		// 1–4: spam checks. Login without its form: what every published Login form has.
		$floor    = $attrs ? null : self::login_floor();
		$honeypot = $attrs ? $s['honeypot'] : ! empty( $floor['honeypot'] );
		$time     = $attrs ? $s['timeCheck'] : ! empty( $floor['timeCheck'] );
		$captchas = $attrs ? array_values( array_diff( [ (string) ( $attrs['formSpam']['captcha'] ?? 'none' ) ], [ 'none', '' ] ) ) : ( $floor['captcha'] ?? [] );
		if ( $honeypot && '' !== $this->post( 'bblocks_website_url' ) ) {
			self::refuse_spam();
		}
		if ( $time && ! BBlocksFormContactHandler::valid_token( $this->post( 'bblocks_token' ), $this->post( 'formId' ) ) ) {
			self::refuse_spam();
		}
		$site      = 'login' === $type ? self::site_rules() : [ 'rateLimit' => false, 'lockout' => null ];
		$rate_on   = ( $attrs && $s['rateLimit'] ) || $site['rateLimit'];
		if ( $rate_on && BBlocksOptinRateLimit::exceeded( 'bblocks_auth' ) ) {
			// Same text as the Contact & Lead forms (ContactHandler.php).
			self::refuse( __( 'Too many requests. Please wait a moment and try again.', 'b-blocks' ), 'bblocks_rate' );
		}
		if ( $captchas ) {
			// Turnstile and reCAPTCHA v2 put their answer in their own field inside the form; v3 uses bblocks_captcha.
			// Without a form, an answer to any captcha the Login forms use is accepted.
			$fields = [ 'turnstile' => 'cf-turnstile-response', 'recaptcha_v2' => 'g-recaptcha-response' ];
			$passed = false;
			foreach ( $captchas as $captcha ) {
				if ( BBlocksFormIntegrations::verify_captcha( $captcha, $this->post( $fields[ $captcha ] ?? 'bblocks_captcha' ), 'bblocks_auth' ) ) {
					$passed = true;
					break;
				}
			}
			if ( ! $passed ) {
				// v2 is a visible checkbox: the visitor can fix it, so say what is missing.
				if ( [ 'recaptcha_v2' ] === $captchas ) {
					self::refuse( __( 'Please complete the security check.', 'b-blocks' ), 'bblocks_captcha' );
				}
				self::refuse_spam();
			}
		}

		// 5: Register rules.
		if ( 'register' === $type && $attrs ) {
			$this->check_register( $s );
		}

		// 6: Login lockout: the strictest site-wide rule, and this form's own rule with a count of its own.
		if ( 'login' === $type ) {
			if ( $site['lockout'] ) {
				$this->check_lockout( $site['lockout'] );
			}
			if ( $attrs && ! empty( $s['lockout']['enabled'] ) ) {
				$this->check_lockout( $s['lockout'], $this->post( 'formId' ) );
			}
		}
	}

	private function check_register( $s ) {
		$email  = strtolower( sanitize_email( $this->post( 'email' ) ) );
		$domain = false !== strpos( $email, '@' ) ? substr( strrchr( $email, '@' ), 1 ) : '';
		if ( '' !== $domain ) {
			$list    = fn( $text ) => array_filter( array_map( fn( $d ) => ltrim( strtolower( trim( $d ) ), '@' ), preg_split( '/[\s,]+/', (string) $text ) ) );
			$allowed = $list( $s['emailDomains']['allowed'] );
			$blocked = $list( $s['emailDomains']['blocked'] );
			if ( ! empty( $s['emailDomains']['disposable'] ) ) {
				/** Throwaway-address domains refused by "Block disposable addresses". */
				$blocked = array_merge( $blocked, (array) apply_filters( 'b_blocks_disposable_email_domains', self::DISPOSABLE ) );
			}
			if ( ( $allowed && ! in_array( $domain, $allowed, true ) ) || in_array( $domain, $blocked, true ) ) {
				// The form shows it under the Email field (BForm.js, errorCode email_domain).
				self::refuse( __( 'This email domain is not allowed.', 'b-blocks' ), 'email_domain' );
			}
		}
		if ( ! empty( $s['registerLimit']['enabled'] ) ) {
			$max = max( 1, (int) $s['registerLimit']['perHour'] );
			if ( (int) get_transient( 'bblocks_reglimit_' . md5( self::ip() ) ) >= $max ) {
				self::refuse( __( 'Too many accounts were created from your connection. Please try again later.', 'b-blocks' ), 'bblocks_limit' );
			}
		}
	}

	private function check_lockout( $lockout, $form_id = '' ) {
		$who = strtolower( $this->post( 'username' ) ?: $this->post( 'email' ) );
		if ( '' === $who ) {
			return;
		}
		// One count per address and real account; names that are no account share one count per address,
		// so random names cannot add a stored entry each.
		$user    = get_user_by( 'login', $who ) ?: get_user_by( 'email', $who );
		$key     = 'bblocks_lock_' . md5( self::ip() . '|' . ( $user ? $user->ID : '' ) . ( '' !== $form_id ? '|' . $form_id : '' ) );
		$minutes = max( 1, (int) $lockout['minutes'] );
		if ( (int) get_transient( $key ) >= max( 1, (int) $lockout['attempts'] ) ) {
			/* translators: %d: minutes. */
			self::refuse( sprintf( _n( 'Too many failed login attempts. Please try again in %d minute.', 'Too many failed login attempts. Please try again in %d minutes.', $minutes, 'b-blocks' ), $minutes ), 'bblocks_locked' );
		}
		// Count this attempt when it fails, clear the count when it succeeds (inside wp_signon()).
		add_action( 'wp_login_failed', function () use ( $key, $minutes ) {
			set_transient( $key, (int) get_transient( $key ) + 1, $minutes * MINUTE_IN_SECONDS );
		} );
		add_action( 'wp_login', function () use ( $key ) {
			delete_transient( $key );
		} );
	}

	/** After a registration from a form with a limit: one more for this visitor this hour. */
	public static function count_registration( $user_id, $payload, $attributes ) {
		$s = self::settings( (array) $attributes );
		if ( ! empty( $s['registerLimit']['enabled'] ) ) {
			$key = 'bblocks_reglimit_' . md5( self::ip() );
			$ttl = (int) get_option( '_transient_timeout_' . $key ) - time();
			set_transient( $key, (int) get_transient( $key ) + 1, $ttl > 0 ? $ttl : HOUR_IN_SECONDS );
		}
	}

	/* =================================================================
	 * Login rules for the whole site (every Login form with lockout or rate limit)
	 * ================================================================= */

	private static function stricter( $a, $b ) {
		if ( ! $a ) {
			return [ 'attempts' => (int) $b['attempts'], 'minutes' => (int) $b['minutes'] ];
		}
		return [ 'attempts' => min( (int) $a['attempts'], (int) $b['attempts'] ), 'minutes' => max( (int) $a['minutes'], (int) $b['minutes'] ) ];
	}

	/** The protection two sets of Login forms both have (honeypot, time check, captcha). */
	private static function weaker( $a, $b ) {
		if ( null === $a ) {
			return $b;
		}
		return [
			'honeypot'  => $a['honeypot'] && $b['honeypot'],
			'timeCheck' => $a['timeCheck'] && $b['timeCheck'],
			'captcha'   => $a['captcha'] && $b['captcha'] ? array_values( array_unique( array_merge( $a['captcha'], $b['captcha'] ) ) ) : [],
		];
	}

	/** What every published Login form on the site has; empty when there is none. */
	private static function login_floor() {
		if ( self::REGISTRY_VERSION !== (int) get_option( self::REGISTRY . 'Version' ) ) {
			self::rebuild();
		}
		$floor = null;
		foreach ( (array) get_option( self::REGISTRY, [] ) as $entry ) {
			if ( ! empty( $entry['floor'] ) ) {
				$floor = self::weaker( $floor, $entry['floor'] );
			}
		}
		return $floor ? $floor : [];
	}

	/** Re-reads every saved post with a Form block (once, after an update that changed the registry format). */
	private static function rebuild() {
		global $wpdb;
		update_option( self::REGISTRY, [], false );
		$ids = $wpdb->get_col( "SELECT ID FROM {$wpdb->posts} WHERE post_status IN ('publish','private') AND post_type <> 'revision' AND post_content LIKE '%wp:b-blocks/form-builder%'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( $ids as $id ) {
			self::index_post( (int) $id, get_post( (int) $id ) );
		}
		update_option( self::REGISTRY . 'Version', self::REGISTRY_VERSION, false );
	}

	/** The strictest lockout and the rate limit of the Login forms that count for the whole site. */
	private static function site_rules() {
		if ( self::REGISTRY_VERSION !== (int) get_option( self::REGISTRY . 'Version' ) ) {
			self::rebuild();
		}
		$rules = [ 'rateLimit' => false, 'lockout' => null ];
		foreach ( (array) get_option( self::REGISTRY, [] ) as $entry ) {
			$rules['rateLimit'] = $rules['rateLimit'] || ! empty( $entry['rateLimit'] );
			if ( ! empty( $entry['lockout'] ) ) {
				$rules['lockout'] = self::stricter( $rules['lockout'], $entry['lockout'] );
			}
		}
		return $rules;
	}

	private static function collect( $blocks, &$found ) {
		foreach ( $blocks as $block ) {
			if ( 'b-blocks/form-builder' === ( $block['blockName'] ?? '' ) && 'login' === ( $block['attrs']['form']['formType'] ?? '' ) ) {
				$s       = self::settings( $block['attrs'] );
				$captcha = (string) ( $block['attrs']['formSpam']['captcha'] ?? 'none' );
				$found['floor'] = self::weaker( $found['floor'] ?? null, [ 'honeypot' => ! empty( $s['honeypot'] ), 'timeCheck' => ! empty( $s['timeCheck'] ), 'captcha' => in_array( $captcha, [ 'none', '' ], true ) ? [] : [ $captcha ] ] );
				if ( $s['rateLimit'] ) {
					$found['rateLimit'] = true;
				}
				if ( ! empty( $s['lockout']['enabled'] ) ) {
					$found['lockout'] = self::stricter( $found['lockout'] ?? null, $s['lockout'] );
				}
			}
			if ( ! empty( $block['innerBlocks'] ) ) {
				self::collect( $block['innerBlocks'], $found );
			}
		}
	}

	/** Keeps the bBlocksAuthGuard option in step with the Login forms of saved content. */
	public static function index_post( $post_id, $post ) {
		if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
			return;
		}
		$registry = (array) get_option( self::REGISTRY, [] );
		$before   = $registry;
		unset( $registry[ $post_id ] );
		if ( in_array( $post->post_status, [ 'publish', 'private' ], true ) && false !== strpos( (string) $post->post_content, 'wp:b-blocks/form-builder' ) ) {
			$found = [];
			self::collect( parse_blocks( $post->post_content ), $found );
			// Forms on private posts do not lower what a nameless Login request must pass.
			if ( 'publish' !== $post->post_status ) {
				unset( $found['floor'] );
			}
			// One author's form must not lock everyone out of every other Login form. Templates need edit_theme_options.
			if ( ! in_array( $post->post_type, [ 'wp_template', 'wp_template_part' ], true ) && ! user_can( (int) $post->post_author, 'manage_options' ) ) {
				unset( $found['rateLimit'], $found['lockout'] );
			}
			if ( $found ) {
				$registry[ $post_id ] = $found;
			}
		}
		if ( $registry !== $before ) {
			update_option( self::REGISTRY, $registry, false );
		}
	}

	public static function forget_post( $post_id ) {
		$registry = (array) get_option( self::REGISTRY, [] );
		if ( isset( $registry[ $post_id ] ) ) {
			unset( $registry[ $post_id ] );
			update_option( self::REGISTRY, $registry, false );
		}
	}
}

new BBlocksFormAuthGuard();
