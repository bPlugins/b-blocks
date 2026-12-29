<?php
/**
 * Contact & Lead forms: captcha verification and email-list integrations.
 *
 * Keys live in the bBlocksApiKeys option (Settings → Integration):
 *   turnstile  [ key => site key,  secret => secret key ]   Cloudflare Turnstile
 *   recaptcha  [ key => site key,  secret => secret key ]   Google reCAPTCHA v3
 *   recaptchaV2 [ key => site key, secret => secret key ]   Google reCAPTCHA v2 ("I'm not a robot" checkbox)
 *   mailchimp  [ key => API key ("…-us21") ]
 * Secrets never reach the browser; every call to a provider is made from PHP.
 *
 * Email-list subscribing runs on b_blocks_form_submitted, after the entry is saved and the
 * notification sent. A provider failure is logged on the entry and never fails the submission.
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}


class BBlocksFormIntegrations {

	const RECAPTCHA_ACTION = 'bblocks_form';

	/**
	 * Captcha chosen in a form (formSpam.captcha) => its keys in bBlocksApiKeys. "recaptcha" is v3 and
	 * stays v3: forms saved with it never change meaning. v2 is a different key type at Google.
	 */
	const CAPTCHA_KEYS = [ 'turnstile' => 'turnstile', 'recaptcha' => 'recaptcha', 'recaptcha_v2' => 'recaptchaV2' ];

	public function __construct() {
		// Email list calls can take seconds: they run after the visitor got the answer.
		add_action( 'b_blocks_form_submitted', fn( $values, $attrs, $context ) => self::later( fn() => $this->subscribe( $values, $attrs, $context ) ), 10, 3 );
		add_action( 'rest_api_init', [ $this, 'routes' ] );
		add_action( 'admin_post_bblocks_captcha_preview', [ $this, 'captcha_preview' ] );
	}

	/**
	 * Editor only: a tiny page that shows the real Google reCAPTCHA widget (v2 checkbox or v3 badge), embedded
	 * by the Form block's editor preview (CaptchaPreview.js). Google cannot run inside the editor canvas: it is a
	 * blob: document, so every key shows "Invalid domain for site key"; and Google's script in the editor page
	 * cannot keep a widget drawn into the canvas alive (after ~30 seconds it switches to its fallback page).
	 * This page has the site's own address, like the front end. Logged-in editors only (admin-post.php runs
	 * this action for logged-in users only); the key is the site's public site key, read here.
	 */
	public function captcha_preview() {
		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_die( '', '', [ 'response' => 403 ] );
		}
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only preview, no state change.
		$type  = sanitize_key( wp_unslash( $_GET['type'] ?? '' ) );
		$theme = 'dark' === sanitize_key( wp_unslash( $_GET['theme'] ?? '' ) ) ? 'dark' : 'light';
		$size  = 'compact' === sanitize_key( wp_unslash( $_GET['size'] ?? '' ) ) ? 'compact' : 'normal';
		// phpcs:enable
		$key = in_array( $type, [ 'recaptcha', 'recaptcha_v2' ], true ) ? self::site_key( $type ) : '';
		if ( '' === $key ) {
			wp_die( '', '', [ 'response' => 404 ] );
		}
		$widget = 'recaptcha' === $type
			? [ 'sitekey' => $key, 'size' => 'invisible', 'badge' => 'inline' ] // v3 has no checkbox: its badge
			: [ 'sitekey' => $key, 'theme' => $theme, 'size' => $size ];
		$src = add_query_arg( [ 'onload' => 'bBlocksCaptchaPreview', 'render' => 'explicit', 'hl' => self::v2_widget( [] )['hl'] ], 'https://www.google.com/recaptcha/api.js' );

		wp_register_style( 'bblocks-captcha-preview', false, [], B_BLOCKS_VERSION );
		wp_add_inline_style( 'bblocks-captcha-preview', 'html,body{margin:0;padding:0;background:transparent;overflow:hidden}' );
		// Google's script: the reCAPTCHA service itself, loaded only in this editor preview.
		wp_register_script( 'bblocks-captcha-preview', $src, [], null, [ 'strategy' => 'async' ] ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- Google's own URL.
		// The editor learns whether the widget appeared ("ok") or Google's script could not load ("failed").
		wp_add_inline_script( 'bblocks-captcha-preview', 'function bBlocksCaptchaTell(s){try{parent.postMessage({bbCaptchaPreview:s},"*")}catch(e){}}'
			. 'window.bBlocksCaptchaPreview=function(){try{grecaptcha.render("bb-captcha",' . wp_json_encode( $widget ) . ');bBlocksCaptchaTell("ok")}catch(e){bBlocksCaptchaTell("failed")}};', 'before' );
		add_filter( 'wp_script_attributes', function ( $attributes ) {
			if ( 'bblocks-captcha-preview-js' === ( $attributes['id'] ?? '' ) ) {
				$attributes['onerror'] = "bBlocksCaptchaTell('failed')";
			}
			return $attributes;
		} );

		nocache_headers();
		header( 'Content-Type: text/html; charset=utf-8' );
		echo '<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex">';
		wp_print_styles( 'bblocks-captcha-preview' );
		echo '</head><body><div id="bb-captcha"></div>';
		wp_print_scripts( 'bblocks-captcha-preview' );
		echo '</body></html>';
		exit;
	}

	/** Jobs run at the end of the request, after the response was sent. */
	private static $later = [];

	public static function later( $job ) {
		if ( ! self::$later ) {
			add_action( 'shutdown', [ __CLASS__, 'run_later' ], 0 );
		}
		self::$later[] = $job;
	}

	/**
	 * Sends the response to the visitor first where the server allows it (PHP-FPM, LiteSpeed);
	 * elsewhere the jobs still run, only without that head start.
	 */
	public static function run_later() {
		$jobs        = self::$later;
		self::$later = [];
		if ( function_exists( 'fastcgi_finish_request' ) ) {
			fastcgi_finish_request();
		} elseif ( function_exists( 'litespeed_finish_request' ) ) {
			litespeed_finish_request();
		}
		ignore_user_abort( true );
		foreach ( $jobs as $job ) {
			$job();
		}
	}

	private static function keys( $name ) {
		$all = get_option( 'bBlocksApiKeys', [] );
		return is_array( $all[ $name ] ?? null ) ? $all[ $name ] : [];
	}

	/* =================================================================
	 * Captcha
	 * ================================================================= */

	/** Site key for the browser, or '' when the captcha is not fully set up. */
	public static function site_key( $type ) {
		if ( ! is_string( $type ) || ! isset( self::CAPTCHA_KEYS[ $type ] ) ) {
			return '';
		}
		$k = self::keys( self::CAPTCHA_KEYS[ $type ] );
		return ( '' !== ( $k['key'] ?? '' ) && '' !== ( $k['secret'] ?? '' ) ) ? (string) $k['key'] : '';
	}

	/**
	 * What the browser needs for a reCAPTCHA v2 checkbox, besides the site key: its language (the site's, D5),
	 * theme and size (the form's Spam Protection settings). Other captchas get nothing extra, so their markup
	 * stays as it was.
	 */
	public static function v2_widget( $form_spam ) {
		$locale = str_replace( '_', '-', determine_locale() );
		// Google knows these regional variants; for other locales it wants only the language ("de", "fr", …).
		$regional = [ 'zh-CN', 'zh-HK', 'zh-TW', 'pt-BR', 'pt-PT', 'en-GB', 'fr-CA', 'de-AT', 'de-CH', 'es-419' ];
		$hl       = in_array( $locale, $regional, true ) ? $locale : strtok( $locale, '-' );
		return [
			/** Language of the reCAPTCHA v2 checkbox (Google's "hl" code). */
			'hl'    => (string) apply_filters( 'b_blocks_form_recaptcha_language', $hl ),
			'theme' => 'dark' === ( $form_spam['theme'] ?? '' ) ? 'dark' : 'light',
			'size'  => 'compact' === ( $form_spam['size'] ?? '' ) ? 'compact' : 'normal',
		];
	}

	/**
	 * Checks a captcha response. Returns true when it passes, or when the form's captcha is not
	 * set up on this site (keys removed): a form must not stop working because a key was deleted.
	 * The other spam checks (honeypot, time trap, rate limit) always run.
	 */
	public static function verify_captcha( $type, $response, $action = self::RECAPTCHA_ACTION ) {
		if ( '' === self::site_key( $type ) ) {
			return true;
		}
		$response = is_string( $response ) ? substr( $response, 0, 4096 ) : '';
		if ( '' === $response ) {
			return false;
		}

		$secret = self::keys( self::CAPTCHA_KEYS[ $type ] )['secret'];
		$ip     = filter_var( wp_unslash( $_SERVER['REMOTE_ADDR'] ?? '' ), FILTER_VALIDATE_IP );
		$url    = 'https://www.google.com/recaptcha/api/siteverify';
		if ( 'turnstile' === $type ) {
			// phpcs:ignore PluginCheck.CodeAnalysis.Offloading.OffloadedContent -- Not a file: the server sends the answer of the captcha here to be checked (readme, External Services).
			$url = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
		}
		$res    = wp_remote_post( $url, [
			'timeout' => 8,
			'body'    => array_filter( [ 'secret' => $secret, 'response' => $response, 'remoteip' => $ip ? $ip : '' ] ),
		] );

		if ( is_wp_error( $res ) ) {
			// The provider could not be reached: refuse, rather than let spam through.
			return self::captcha_refused( $type, sprintf( 'could not reach the provider (%s)', $res->get_error_message() ) );
		}

		$body = json_decode( wp_remote_retrieve_body( $res ), true );
		if ( empty( $body['success'] ) ) {
			$codes = is_array( $body['error-codes'] ?? null ) ? implode( ', ', array_map( 'sanitize_key', $body['error-codes'] ) ) : 'no reason given';
			// "browser-error" usually means the site's domain is not in the key's domain list (Google shows
			// it only inside the badge), or a browser extension blocked Google.
			$hint = false !== strpos( $codes, 'browser-error' ) ? ' (check that this site\'s domain, for example localhost, is in the key\'s domain list in the Google reCAPTCHA admin console, and that no browser extension blocks Google)' : '';
			if ( 'recaptcha_v2' === $type && false !== strpos( $codes, 'timeout-or-duplicate' ) ) {
				$hint = ' (the box was ticked more than 2 minutes before sending, or the same answer was sent twice)';
			} elseif ( 'recaptcha_v2' === $type && false !== strpos( $codes, 'invalid-input-response' ) ) {
				$hint = ' (the answer did not come from this site key: check that the v2 site key and secret key are from the same Google key, and that it is a v2 Checkbox key)';
			}
			return self::captcha_refused( $type, 'the provider refused the token: ' . $codes . $hint );
		}
		if ( 'recaptcha' === $type ) {
			/** Lowest reCAPTCHA v3 score that passes (0.0 = bot, 1.0 = human). */
			$threshold = (float) apply_filters( 'b_blocks_form_recaptcha_threshold', 0.5 );
			$score     = (float) ( $body['score'] ?? 0 );
			if ( $score < $threshold ) {
				return self::captcha_refused( $type, sprintf( 'score %s is below %s', $score, $threshold ) );
			}
			if ( $action !== ( $body['action'] ?? '' ) ) {
				return self::captcha_refused( $type, sprintf( 'action "%s" instead of "%s"', sanitize_key( (string) ( $body['action'] ?? '' ) ), $action ) );
			}
		}
		delete_transient( 'bblocks_captcha_last_error' );
		return true;
	}

	/**
	 * A refused check with a token: logged, and kept for a day so the form settings can show the
	 * site owner why (a wrong key type, a domain missing from the key, low scores…).
	 */
	private static function captcha_refused( $type, $reason ) {
		if ( defined( 'WP_DEBUG' ) && WP_DEBUG && defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
			error_log( 'bBlocks form: ' . $type . ' check refused - ' . $reason ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
		}
		set_transient( 'bblocks_captcha_last_error', [ 'type' => $type, 'reason' => $reason, 'time' => time() ], DAY_IN_SECONDS );
		return false;
	}

	/* =================================================================
	 * Mailchimp
	 * ================================================================= */

	/** Base URL and auth headers of Mailchimp for a key, or null when the key looks wrong (or for another service). */
	private static function endpoint( $provider, $key ) {
		$key = (string) $key;
		if ( 'mailchimp' !== $provider ) {
			return null;
		}
		return preg_match( '/^[a-f0-9]{32}-(us\d{1,3})$/i', $key, $m ) ? [ 'https://' . strtolower( $m[1] ) . '.api.mailchimp.com/3.0/', [ 'Authorization' => 'Basic ' . base64_encode( 'bblocks:' . $key ) ] ] : null;
	}

	public static function label( $provider ) {
		return [ 'mailchimp' => 'Mailchimp' ][ $provider ] ?? $provider;
	}

	public static function api( $provider, $method, $path, $body = null, $key = null ) {
		$endpoint = self::endpoint( $provider, null !== $key ? $key : ( self::keys( $provider )['key'] ?? '' ) );
		if ( ! $endpoint ) {
			/* translators: %s: email service name. */
			return new WP_Error( 'bblocks_list_key', sprintf( __( '%s is not set up: add the API key in bBlocks → Settings → Integration.', 'b-blocks' ), self::label( $provider ) ) );
		}
		$res = wp_remote_request( $endpoint[0] . ltrim( $path, '/' ), [
			'method'  => $method,
			'timeout' => 10,
			'headers' => $endpoint[1] + [ 'Content-Type' => 'application/json' ],
			'body'    => null !== $body ? wp_json_encode( $body ) : null,
		] );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$code = wp_remote_retrieve_response_code( $res );
		$json = json_decode( wp_remote_retrieve_body( $res ), true );
		if ( $code < 200 || $code >= 300 ) {
			$text = $json['detail'] ?? $json['message'] ?? $json['title'] ?? ( is_array( $json['errors'] ?? null ) ? wp_json_encode( $json['errors'] ) : 'HTTP ' . $code );
			return new WP_Error( 'bblocks_list_' . $code, sanitize_text_field( is_string( $text ) ? $text : 'HTTP ' . $code ), [ 'status' => $code ] );
		}
		return is_array( $json ) ? $json : [];
	}

	/** Is the key accepted by the provider? (Settings → Integration "Save".) */
	public static function test_key( $provider, $key ) {
		if ( ! self::endpoint( $provider, $key ) ) {
			/* translators: %s: email service name. */
			return [ 'valid' => false, 'message' => 'mailchimp' === $provider ? __( 'This does not look like a Mailchimp API key (it ends with -us followed by a number).', 'b-blocks' ) : sprintf( __( 'This does not look like a %s API key.', 'b-blocks' ), self::label( $provider ) ) ];
		}
		$res = self::api( 'mailchimp', 'GET', 'ping', null, $key );
		if ( is_wp_error( $res ) && in_array( $res->get_error_data()['status'] ?? 0, [ 401, 403 ], true ) ) {
			/* translators: %s: email service name. */
			return [ 'valid' => false, 'message' => sprintf( __( '%s did not accept this API key.', 'b-blocks' ), self::label( $provider ) ) ];
		}
		// Only an answer from the service proves the key works (a timeout or a 5xx proves nothing).
		if ( is_wp_error( $res ) ) {
			/* translators: 1: email service name, 2: error text. */
			return [ 'valid' => false, 'message' => sprintf( __( 'The key could not be checked: %1$s did not answer (%2$s). Please try again in a minute.', 'b-blocks' ), self::label( $provider ), $res->get_error_message() ) ];
		}
		return [ 'valid' => true ];
	}

	/** Kept for the Settings screen code written before the other providers. */
	public static function test_mailchimp_key( $key ) {
		return self::test_key( 'mailchimp', $key );
	}

	/**
	 * After a valid submission: add the visitor to the form's email list. The outcome is stored
	 * on the entry (_bblocks_list) when there is one. Runs on b_blocks_form_submitted.
	 */
	public function subscribe( $values, $attrs, $context ) {
		$list     = $attrs['formActions']['list'] ?? [];
		$provider = $list['provider'] ?? '';
		$entry_id = (int) ( $context['entryId'] ?? 0 );
		$log      = function ( $status ) use ( $entry_id ) {
			if ( $entry_id ) {
				update_post_meta( $entry_id, '_bblocks_list', $status );
			}
		};

		// Only Mailchimp: a form saved with another service is not subscribed.
		if ( 'mailchimp' !== $provider ) {
			return;
		}
		$list_id = preg_replace( '/[^A-Za-z0-9_-]/', '', (string) ( $list['listId'] ?? '' ) );
		if ( '' === $list_id ) {
			$log( 'failed: ' . __( 'no audience chosen', 'b-blocks' ) );
			return;
		}

		$email    = '';
		$consents = [];
		$first    = '';
		$last     = '';
		foreach ( $values as $name => $item ) {
			$value = is_array( $item['value'] ) ? '' : (string) $item['value'];
			if ( '' === $email && 'email' === $item['type'] && is_email( $value ) ) {
				$email = $value;
			}
			if ( 'consent' === $item['type'] ) {
				$consents[] = 'yes' === $value;
			}
			$key = strtolower( $name );
			if ( in_array( $key, [ 'name', 'full_name', 'fullname' ], true ) && '' !== $value && '' === $first ) {
				$parts = preg_split( '/\s+/', trim( $value ), 2 );
				$first = $parts[0];
				$last  = '' === $last ? ( $parts[1] ?? '' ) : $last;
			}
			if ( in_array( $key, [ 'fname', 'first_name', 'firstname' ], true ) && '' !== $value ) {
				$first = $value;
			}
			if ( in_array( $key, [ 'lname', 'last_name', 'lastname' ], true ) && '' !== $value ) {
				$last = $value;
			}
		}

		if ( '' === $email ) {
			$log( 'skipped: ' . __( 'no email address', 'b-blocks' ) );
			return;
		}
		// GDPR: with a consent box in the form, only visitors who ticked it are subscribed.
		if ( false !== ( $list['onlyIfConsent'] ?? true ) && $consents && ! in_array( true, $consents, true ) ) {
			$log( 'skipped: ' . __( 'consent not given', 'b-blocks' ) );
			return;
		}

		$double = false !== ( $list['doubleOptIn'] ?? true );
		$first  = mb_substr( $first, 0, 100 );
		$last   = mb_substr( $last, 0, 100 );

		$status = $double ? 'pending' : 'subscribed';
		$member = [ 'email_address' => $email, 'status_if_new' => $status ];
		$merge  = array_filter( [ 'FNAME' => $first, 'LNAME' => $last ] );
		// skip_merge_validation: an audience whose merge fields are required (e.g. a phone) still
		// takes the person; the form has no way to fill those fields.
		$path = 'lists/' . $list_id . '/members/' . md5( strtolower( $email ) ) . '?skip_merge_validation=true';
		$res  = self::api( 'mailchimp', 'PUT', $path, $merge ? $member + [ 'merge_fields' => $merge ] : $member );
		// An audience without FNAME/LNAME rejects them: try once more without names (only then,
		// not for other refusals such as an invalid address).
		if ( is_wp_error( $res ) && $merge && 400 === ( $res->get_error_data()['status'] ?? 0 ) && false !== stripos( $res->get_error_message(), 'merge' ) ) {
			$res = self::api( 'mailchimp', 'PUT', $path, $member );
		}
		// An existing member keeps their status (an unsubscribed person is not re-subscribed).
		$done = is_wp_error( $res ) ? $res : sanitize_key( $res['status'] ?? $status );

		if ( is_wp_error( $done ) ) {
			if ( defined( 'WP_DEBUG' ) && WP_DEBUG && defined( 'WP_DEBUG_LOG' ) && WP_DEBUG_LOG ) {
				error_log( 'bBlocks form: ' . self::label( $provider ) . ' subscribe failed - ' . $done->get_error_message() ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log
			}
			$log( 'failed: ' . $done->get_error_message() );
			return;
		}
		$log( $done );
	}

	/* =================================================================
	 * Editor routes (form settings panels)
	 * ================================================================= */

	public function routes() {
		$editor = fn() => current_user_can( 'edit_posts' );

		register_rest_route( 'b-blocks/v1', '/form-integrations', [
			'methods'             => 'GET',
			'callback'            => fn() => new WP_REST_Response( [
				'turnstile' => '' !== self::site_key( 'turnstile' ),
				'recaptcha' => '' !== self::site_key( 'recaptcha' ),
				'recaptcha_v2' => '' !== self::site_key( 'recaptcha_v2' ),
				// Public site keys (never secrets; the front end prints them too) and the v2 language, so the
				// editor can show the real captcha widgets. '' when a captcha is not fully set up.
				'siteKeys'      => [
					'turnstile'    => self::site_key( 'turnstile' ),
					'recaptcha'    => self::site_key( 'recaptcha' ),
					'recaptcha_v2' => self::site_key( 'recaptcha_v2' ),
				],
				// Editor preview page for Google's widgets (see captcha_preview()).
				'captchaPreviewUrl' => admin_url( 'admin-post.php?action=bblocks_captcha_preview' ),
				'mailchimp'  => (bool) self::endpoint( 'mailchimp', self::keys( 'mailchimp' )['key'] ?? '' ),
				'canManage'  => current_user_can( 'manage_options' ),
				// The last refused captcha check (for the site owner only).
				'captchaLastError' => current_user_can( 'manage_options' ) ? get_transient( 'bblocks_captcha_last_error' ) : false,
			] ),
			'permission_callback' => $editor,
		] );

		register_rest_route( 'b-blocks/v1', '/form-lists', [
			'methods'             => 'GET',
			'callback'            => [ $this, 'lists' ],
			// Listing audiences uses the site's Mailchimp key, so only people who can set that key may do it.
			'permission_callback' => fn() => current_user_can( 'manage_options' ),
		] );
	}

	/** Mailchimp audiences for the editor's picker (cached 10 minutes). */
	public function lists( WP_REST_Request $request ) {
		$provider = sanitize_key( (string) ( $request->get_param( 'provider' ) ?: 'mailchimp' ) );
		if ( 'mailchimp' !== $provider ) {
			return new WP_REST_Response( [ 'message' => __( 'Unknown email service.', 'b-blocks' ) ], 400 );
		}
		$cache_key = 'bblocks_form_lists_' . $provider;
		$cache     = get_transient( $cache_key );
		if ( is_array( $cache ) && ! rest_sanitize_boolean( $request->get_param( 'refresh' ) ) ) {
			return new WP_REST_Response( $cache );
		}
		// Up to 1000 audiences (Mailchimp's maximum per request).
		$rows = self::api( 'mailchimp', 'GET', 'lists?count=1000&fields=lists.id,lists.name' );
		if ( is_wp_error( $rows ) ) {
			return new WP_REST_Response( [ 'message' => $rows->get_error_message() ], 'bblocks_list_key' === $rows->get_error_code() ? 400 : 502 );
		}
		$rows  = $rows['lists'] ?? $rows;
		$lists = array_values( array_map( fn( $l ) => [ 'id' => sanitize_text_field( (string) ( $l['id'] ?? '' ) ), 'name' => sanitize_text_field( (string) ( $l['name'] ?? '' ) ) ], is_array( $rows ) ? $rows : [] ) );
		set_transient( $cache_key, $lists, 10 * MINUTE_IN_SECONDS );
		return new WP_REST_Response( $lists );
	}
}

new BBlocksFormIntegrations();
