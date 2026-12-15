<?php
/**
 * Plugin Name: bBlocks
 * Description: Gutenberg blocks plugin with 75+ customizable blocks, patterns and templates that turn the WordPress block editor into a fast, lightweight page builder.
 * Version: 2.1.19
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

if (function_exists('b_blocks_fs')) {
	register_activation_hook(__FILE__, function () {
		if (is_plugin_active('b-blocks/plugin.php')) {
			deactivate_plugins('b-blocks/plugin.php');
		}
		if (is_plugin_active('b-blocks-pro/plugin.php')) {
			deactivate_plugins('b-blocks-pro/plugin.php');
		}
	});
} else {

	define( 'B_BLOCKS_FILE', __FILE__ );

	require_once plugin_dir_path( __FILE__ ) . 'includes/Constants.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/StyleGenerator.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Sanitize.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Settings.php';

	// Require files
	require_once B_BLOCKS_DIR_PATH . 'includes/Dashboard.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/EnqueueScripts.php';
	require_once B_BLOCKS_DIR_PATH . 'includes/Utils.php';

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
	require_once B_BLOCKS_DIR_PATH . 'includes/blocks/newsletter/NewsletterHandler.php';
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