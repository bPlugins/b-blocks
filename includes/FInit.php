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
	// Signal that SDK was initiated.
	do_action( 'b_blocks_fs_loaded' );
}
