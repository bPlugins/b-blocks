<?php
/**
 * Tells the free plugin whether bBlocks Pro is active, so it can stay idle.
 *
 * Returns the check as a function without a name, so nothing is declared here: loading this file
 * again (a second copy of the plugin in another folder) can never clash.
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Whether bBlocks Pro is active on this site or network (and its file exists).
 *
 * @return bool
 */
return static function () {
	$plugins = wp_get_active_and_valid_plugins();
	if ( is_multisite() ) {
		$plugins = array_merge( $plugins, wp_get_active_network_plugins() );
	}

	foreach ( $plugins as $plugin ) {
		if ( 'b-blocks-pro/plugin.php' === plugin_basename( $plugin ) ) {
			return true;
		}
	}

	return false;
};
