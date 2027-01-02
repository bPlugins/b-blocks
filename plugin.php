<?php
/**
 * Plugin Name: bBlocks – Page Builder Blocks & Patterns Collection
 * Description: Gutenberg blocks plugin with 75+ customizable blocks, patterns and templates that turn the WordPress block editor into a fast, lightweight page builder.
 * Version: 2.2.1
 * Requires at least: 6.7
 * Requires PHP: 7.4
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: b-blocks
 */

// ABS PATH
if (!defined('ABSPATH')) {
	exit;
}

/*
 * bBlocks Pro contains everything this plugin does. While Pro is active this plugin stays idle, so
 * the blocks and their settings are never loaded twice. It never deactivates Pro, or itself: the
 * administrator decides which plugin to keep. A second copy of this plugin, in another folder, stays idle too.
 */
$bblocks_pro_is_active = require __DIR__ . '/includes/pro-active.php';

if ( function_exists( 'b_blocks_fs' ) || $bblocks_pro_is_active() ) {
	// On the Plugins screen only, until this user hides it ("Don't show again" keeps it hidden; uninstall.php
	// deletes the user meta).
	add_action(
		'admin_notices',
		static function () use ( $bblocks_pro_is_active ) {
			global $pagenow;
			if ( 'plugins.php' !== $pagenow || ! current_user_can( 'activate_plugins' ) ) {
				return;
			}
			if ( ! $bblocks_pro_is_active() ) {
				printf(
					'<div class="notice notice-info is-dismissible"><p>%s</p></div>',
					esc_html__( 'Another copy of bBlocks is active, so this copy is paused. You can deactivate one of the two: your blocks and settings stay.', 'b-blocks' )
				);
				return;
			}
			if ( get_user_meta( get_current_user_id(), 'bblocks_pro_paused_dismissed', true ) ) {
				return;
			}
			$dismiss = wp_nonce_url( admin_url( 'admin-post.php?action=bblocks_dismiss_pro_paused' ), 'bblocks_dismiss_pro_paused' );
			printf(
				'<div class="notice notice-info is-dismissible"><p>%1$s <a href="%2$s">%3$s</a></p></div>',
				esc_html__( 'bBlocks Pro is active, so the free bBlocks plugin is paused. Pro includes everything it does, so you can deactivate the free plugin.', 'b-blocks' ),
				esc_url( $dismiss ),
				esc_html__( "Don't show again", 'b-blocks' )
			);
		}
	);
	add_action(
		'admin_post_bblocks_dismiss_pro_paused',
		static function () {
			check_admin_referer( 'bblocks_dismiss_pro_paused' );
			if ( ! current_user_can( 'activate_plugins' ) ) {
				wp_die( esc_html__( 'Sorry, you are not allowed to do that.', 'b-blocks' ), 403 );
			}
			update_user_meta( get_current_user_id(), 'bblocks_pro_paused_dismissed', 1 );
			wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'plugins.php' ) );
			exit;
		}
	);
} else {

	define( 'B_BLOCKS_FILE', __FILE__ );

	require_once plugin_dir_path( __FILE__ ) . 'includes/Constants.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/FInit.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Sanitize.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Settings.php';

	// Require files
	require_once B_BLOCKS_DIR_PATH . 'includes/Dashboard.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/EnqueueScripts.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Utils.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/BlockFunctions.php';

	require_once B_BLOCKS_DIR_PATH . 'includes/posts/Posts.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Templates/Templates.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/cursor.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Ai.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/ApiKeys.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Performance.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/SiteScanner.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Instagram.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/OptinRateLimit.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/FormHandler.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/RegisterMail.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/AuthGuard.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/AuthOptions.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/ContactHandler.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/Entries.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/Integrations.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/form/Files.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/document-embed/DocumentEmbedHandler.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/woo-add-to-cart/WooAddToCart.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/woo-product-details/WooProductDetails.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/woo-product-grid/WooProductGrid.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/woo-product-images/WooProductImages.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/woo-product-price/WooProductPrice.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/woo-product-rating/WooProductRating.php';

	// Blocks, settings and uploads
	require_once B_BLOCKS_DIR_PATH . 'includes/BlocksList.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/RegisterBlocks.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/TypedMarkup.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/UploadFileTypes.php';
}