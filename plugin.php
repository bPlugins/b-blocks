<?php
/**
 * Plugin Name: bBlocks
 * Description: Gutenberg blocks plugin with 75+ customizable blocks, patterns and templates that turn the WordPress block editor into a fast, lightweight page builder.
 * Version: 2.2.0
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

// bBlocks Pro already has everything in this plugin. While Pro is active (on this site or network-wide), or another
// bBlocks copy is already loaded, load nothing, so no class or function is declared twice, and say so on the Plugins
// screen. Plugins load in folder-name order, so this file runs before Pro's and b_blocks_fs() does not exist yet:
// read the active plugin lists instead. This plugin never deactivates Pro; with Pro turned off it runs again.
if (
	function_exists( 'b_blocks_fs' ) || defined( 'B_BLOCKS_FILE' ) || (
		file_exists( WP_PLUGIN_DIR . '/b-blocks-pro/plugin.php' ) && (
			in_array( 'b-blocks-pro/plugin.php', (array) get_option( 'active_plugins', [] ), true ) ||
			( is_multisite() && isset( ( (array) get_site_option( 'active_sitewide_plugins', [] ) )['b-blocks-pro/plugin.php'] ) )
		)
	)
) {
	add_action( 'all_admin_notices', function () {
		$screen = get_current_screen();
		if ( ! current_user_can( 'activate_plugins' ) || ! $screen || ! in_array( $screen->id, [ 'plugins', 'plugins-network' ], true ) ) {
			return;
		}
		?>
		<div class="notice notice-info">
			<p><?php esc_html_e( 'bBlocks is paused because bBlocks Pro is active and already includes all of its blocks and settings. You can deactivate bBlocks here: your content and settings stay.', 'b-blocks' ); ?></p>
		</div>
		<?php
	} );
} else {

	define( 'B_BLOCKS_FILE', __FILE__ );

	require_once plugin_dir_path( __FILE__ ) . 'includes/Constants.php';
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
	require_once B_BLOCKS_DIR_PATH . 'includes/RegisterSettings.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/UploadFileTypes.php';
}