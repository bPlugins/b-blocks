<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Freemius SDK (vendor/freemius): the usage-tracking opt-in and, after opting in, the Account page. Nothing is sent
// to Freemius until an administrator opts in. This is the free build: is_premium is false.
if ( ! function_exists( 'b_blocks_fs' ) ) {
	// Create a helper function for easy SDK access.
	function b_blocks_fs() {
		global $b_blocks_fs;

		if ( ! isset( $b_blocks_fs ) ) {
			// Include Freemius SDK.
			require_once B_BLOCKS_DIR_PATH . 'vendor/freemius/start.php';

			$b_blocks_fs = fs_dynamic_init( [
				'id'               => '12845',
				'slug'             => 'b-blocks',
				'premium_slug'     => 'b-blocks-pro',
				'type'             => 'plugin',
				'public_key'       => 'pk_d6426b344df4918bc066a7a0b4719',
				'is_premium'       => false,
				'premium_suffix'   => 'Pro',
				'has_addons'       => false,
				'has_paid_plans'   => true,
				'menu'             => [
					'slug'       => 'b-blocks',
					'first-path' => 'admin.php?page=b-blocks',
					'contact'    => false,
					'support'    => false,
					// No Freemius Upgrade page: just opening it asks api.freemius.com for prices before any opt-in. The
					// bBlocks dashboard has its own Pricing page.
					'pricing'    => false,
				],
				'is_live'          => true,
				'is_org_compliant' => true,
			] );
		}

		return $b_blocks_fs;
	}

	// Init Freemius.
	b_blocks_fs();
	// No trial promotion: Freemius would show it on every admin screen, 24 hours after install and then every 30 days.
	b_blocks_fs()->add_filter( 'show_trial', '__return_false' );
	// This plugin never deactivates another plugin: turns off the SDK's "deactivate the other version on activation".
	b_blocks_fs()->add_filter( 'deactivate_on_activation', '__return_false' );
	// Activation stays on the Plugins screen; the bBlocks dashboard still offers the opt-in when it is opened.
	b_blocks_fs()->add_filter( 'redirect_on_activation', '__return_false' );
	// Skip is remembered across reactivation. Freemius' own activation hook (priority 10) clears the "skipped" state
	// when the same version is activated again, so the opt-in screen and its notice came back after every
	// deactivate + activate. Priority 5 notes whether the site (or the network) had skipped; priority 20 skips again.
	// skip_connection() only writes the SDK's local state: nothing is sent to Freemius.
	$bblocks_fs_activate_hook = 'activate_' . plugin_basename( B_BLOCKS_FILE );
	$bblocks_fs_skipped       = '';
	add_action(
		$bblocks_fs_activate_hook,
		static function () use ( &$bblocks_fs_skipped ) {
			if ( b_blocks_fs()->is_registered() ) {
				return;
			}
			if ( b_blocks_fs()->is_network_anonymous() ) {
				$bblocks_fs_skipped = 'network';
			} elseif ( b_blocks_fs()->is_anonymous() ) {
				$bblocks_fs_skipped = 'site';
			}
		},
		5
	);
	add_action(
		$bblocks_fs_activate_hook,
		static function () use ( &$bblocks_fs_skipped ) {
			if ( '' === $bblocks_fs_skipped || b_blocks_fs()->is_registered() || b_blocks_fs()->is_anonymous() ) {
				return;
			}
			b_blocks_fs()->skip_connection( 'network' === $bblocks_fs_skipped );
		},
		20
	);
	// No "why are you deactivating?" dialog on the Plugins screen.
	b_blocks_fs()->add_filter( 'show_deactivation_feedback_form', '__return_false' );
	// The opt-in screen says what it asks for: usage data goes to Freemius. The SDK's own text is about update emails and
	// offers. Keep it in step with the Freemius entry in readme.txt (External Services).
	$bblocks_fs_optin_title = static function () {
		return '<h2>' . esc_html__( 'Share usage data to help improve bBlocks?', 'b-blocks' ) . '</h2>';
	};
	$bblocks_fs_optin_text  = static function () {
		return esc_html__( 'If you allow it, bBlocks sends your name and email address, the site address and title, the WordPress, PHP and plugin versions, the site language, and when the plugin is activated or deactivated to Freemius, our usage analytics service. You may also get emails about updates and offers. You choose below whether the list of installed plugins and themes is sent too.', 'b-blocks' )
			. '<br><br>' . esc_html__( 'This is optional. If you skip it, nothing is sent and every feature works the same.', 'b-blocks' );
	};
	b_blocks_fs()->add_filter( 'connect-header', $bblocks_fs_optin_title );
	b_blocks_fs()->add_filter( 'connect-header_on-update', $bblocks_fs_optin_title );
	b_blocks_fs()->add_filter( 'connect_message', $bblocks_fs_optin_text );
	b_blocks_fs()->add_filter( 'connect_message_on_update', $bblocks_fs_optin_text );
	// bBlocks' Freemius notices show only on bBlocks' own screens and on the Plugins screen. The filter belongs to this
	// plugin's notice manager, so other plugins' Freemius notices are not affected.
	b_blocks_fs()->add_filter(
		'show_admin_notice',
		static function ( $show, $msg = [] ) {
			// The SDK's reminder "You are just one step away - Complete ... Activation Now" is never shown: bBlocks is
			// already active without the opt-in, and the notice has no close button. The bBlocks page still asks.
			if ( 'update-nag' === ( $msg['type'] ?? '' ) && empty( $msg['sticky'] ) ) {
				return false;
			}
			$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			if ( ! $screen ) {
				return $show;
			}
			// parent_base is the menu slug (screen IDs of sub-pages use the translated menu title); base 'plugins' also
			// covers the network Plugins screen.
			$own = 'b-blocks' === $screen->parent_base || 'plugins' === $screen->base;
			return $own ? $show : false;
		},
		10,
		2
	);
	// The SDK still answers the addresses of its hidden Pricing and Contact pages (no menu links to them, but after an
	// opt-in the Account page's Upgrade links do). Its Pricing page loads Google Analytics and a remote checkout script,
	// which WordPress.org does not allow in wp-admin, with or without an opt-in; Contact leads to freemius.com with the
	// site's address. Both always open bBlocks' own pages instead. Runs before the SDK's own admin_init redirect.
	add_action(
		'admin_init',
		static function () {
			$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only reads which page is asked for
			if ( in_array( $page, [ 'b-blocks-pricing', 'b-blocks-contact' ], true ) ) {
				wp_safe_redirect( admin_url( 'admin.php?page=b-blocks' . ( 'b-blocks-pricing' === $page ? '#/pricing' : '' ) ) );
				exit;
			}
		},
		1
	);
	// Signal that SDK was initiated.
	do_action( 'b_blocks_fs_loaded' );
}
