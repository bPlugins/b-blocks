<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Runs when bBlocks is deleted from the Plugins screen. WordPress includes this file without loading the
 * plugin, so nothing bBlocks defines exists here.
 *
 * Removes bBlocks' data only when an administrator turned on Settings → Privacy & Data → Danger Zone →
 * "Delete plugin data on uninstall" (bBlocksSettings['delete_data'], includes/Settings.php). Off, the
 * default: nothing is removed, so deleting and reinstalling bBlocks loses nothing.
 *
 * Removed: every form entry and its uploaded files, the private uploads folder, every bBlocks option
 * (Settings → Forms, Privacy, Performance, Site Scanner, Integration API keys, Instagram, Custom Cursor,
 * the blocks turned off, Template Library favorites, download counts, login protection), the Custom Cursor
 * and missing-alt post meta, the bBlocks user meta, the scheduled events, the bBlocks transients, the page
 * cache folder (uploads/b-blocks/cache, with the local font files, and the old wp-content/cache/b-blocks) and the saved CSS files
 * (uploads/b-blocks/css).
 * Kept: the bBlocks blocks inside posts, the images imported from the Template Library (Media Library
 * items), the profile fields Register forms saved on users, and the .webp copies made next to images.
 *
 * Nothing is removed while another bBlocks copy (the other edition, or a second copy in another folder) is
 * still installed: switching from bBlocks to bBlocks Pro and deleting the free copy, or deleting a stray copy,
 * must not lose anything. On multisite each site follows its own
 * switch.
 *
 * @package bBlocks
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

// WordPress includes this file inside uninstall_plugin(), so the database object has to be pulled in.
global $wpdb;

// Unlike bBlocks Pro, do not run the Freemius uninstall hook here: for someone who skipped the opt-in it sends their
// deactivation feedback to Freemius, and if they unticked "anonymous" in that form it opts them in. Free sends nothing
// without an opt-in.

// Every bBlocks copy shares this data: the other edition (free ⇄ Pro), and any second copy in another folder, such as
// the b-blocks-<random>/ that WordPress makes from a zip without a b-blocks folder inside. While one is installed,
// everything stays.
// This copy is known by its own file: WP_UNINSTALL_PLUGIN keeps the name of the first plugin deleted in a request. A copy
// deleted just before this one can still be in the list, but its file is gone.
$bblocks_this   = realpath( __DIR__ . '/plugin.php' );
$bblocks_others = array_filter(
	get_plugins(),
	function ( $data, $plugin ) use ( $bblocks_this ) {
		$file = WP_PLUGIN_DIR . '/' . $plugin;
		return 'b-blocks' === $data['TextDomain'] && file_exists( $file ) && realpath( $file ) !== $bblocks_this;
	},
	ARRAY_FILTER_USE_BOTH
);
if ( $bblocks_others ) {
	return;
}

$bblocks_options = [
	'bBlocksForms', 'bBlocksSettings', 'bBlocksAuthGuard', 'bBlocksAuthGuardVersion', 'bBlocksApiKeys',
	'bBlocksDisabledBlocks', 'bBlocksPerformance', 'bBlocksPerformancePreloadFails', 'bBlocksPerformanceHFVersion',
	'bBlocksPerformanceWebpUsed', 'bBlocksSiteScan', 'bBlocksSiteScanIgnored', 'b_blocks_instagram', 'bBlocksUtils', 'bblocks_instagram_cache_version',
	'bBlocks_custom_cursor_settings', 'bblocksFavoritesTemplates', 'b_blocks_de_download_counts', 'bblocks_form_entries_renamed', 'bblocks_old_class_names',
];

$bblocks_transients = [
	// Forms, login protection, newsletter and popup rate limits
	'bb_form_loc_', 'bb_rl_bb_form_', 'bb_form_ar_', 'bb_form_lists_', 'bb_form_mailchimp_lists', 'bb_form_unread',
	'bb_rl_bb_auth_', 'bb_lock_', 'bb_reglimit_', 'bb_captcha_last_error', 'bb_verify_resend_', 'bb_rl_bb_po_', 'bb_rl_bb_no_',
	// Instagram, Performance, Template Library, Document Embed / Library, SVG uploads, Video Popup, activation notice
	'b_blocks_instagram_feed_', 'bb_ig_rl_', 'bblocks_cache_stats', 'bblocks_preload_', 'bblocks_alt_', 'bblocks_font_', 'bbhf2_',
	'bblocks_tpl_', 'bb_de_ip_', 'bb_de_dl_', 'bb_de_box_', 'bb_dl_ids_', 'b_blocks_svg_', 'bb_vp_vimeo_thumb_',
	'bblocks_show_activation_notice',
	// The same data under the bblocks_ names used since 2.2.0 (the bb_ ones above are what 2.1.x left behind)
	'bblocks_form_loc_', 'bblocks_rl_', 'bblocks_ai_', 'bblocks_form_lists_', 'bblocks_form_unread', 'bblocks_lock_', 'bblocks_reglimit_',
	'bblocks_captcha_last_error', 'bblocks_ig_rl_', 'bblocks_hf2_', 'bblocks_dl_ids_',
];

$bblocks_cron = [ 'bblocks_forms_retention', 'bblocks_performance_preload', 'bblocks_performance_rebuild', 'bblocks_performance_fonts' ];

// One pass per site on multisite (each site has its own switch), one pass otherwise (0: no blog switch).
$bblocks_sites = is_multisite() ? get_sites( [ 'fields' => 'ids', 'number' => 0 ] ) : [ 0 ];
// The users of a network are shared by its sites: their bBlocks settings go when a site deletes its data and no other
// site keeps any.
$bblocks_deletes = false;
$bblocks_keeps   = false;

foreach ( $bblocks_sites as $bblocks_site ) {
	if ( $bblocks_site ) {
		switch_to_blog( $bblocks_site );
	}

	// The Danger Zone switch: anything but an array with a truthy delete_data keeps this site's data.
	$bblocks_settings = get_option( 'bBlocksSettings', [] );
	if ( is_array( $bblocks_settings ) && ! empty( $bblocks_settings['delete_data'] ) ) {
		$bblocks_deletes = true;

		// Entries, in batches. Their files go with the private uploads folder below (the plugin is not loaded,
		// so Files.php does not remove them one by one).
		do {
			$bblocks_ids = $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type IN ( %s, %s ) LIMIT 200", 'bblocks_form_entry', 'bb_form_entry' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$bblocks_deleted = 0;
			foreach ( $bblocks_ids as $bblocks_id ) {
				$bblocks_deleted += wp_delete_post( (int) $bblocks_id, true ) ? 1 : 0;
			}
		} while ( $bblocks_deleted ); // None deleted: nothing left, or another plugin keeps them.

		// Files: the private form uploads, the saved CSS files and the page cache (with the local fonts). A folder
		// is removed only when it really lies inside its root, and links are deleted, never followed.
		$bblocks_uploads      = wp_upload_dir( null, false );
		$bblocks_uploads_root = realpath( $bblocks_uploads['basedir'] );
		$bblocks_folders      = [
			[ trailingslashit( $bblocks_uploads['basedir'] ) . 'bblocks-forms', $bblocks_uploads_root ],
			[ trailingslashit( $bblocks_uploads['basedir'] ) . 'b-blocks/css', $bblocks_uploads_root ],
			[ trailingslashit( $bblocks_uploads['basedir'] ) . 'b-blocks/cache', $bblocks_uploads_root ],
			// Where the page cache was before 2.2.0.
			[ WP_CONTENT_DIR . '/cache/b-blocks', realpath( WP_CONTENT_DIR . '/cache' ) ],
		];
		// Local files only, so the direct filesystem class, never FTP credentials. Its rmdir() is not recursive here:
		// a folder goes only when it is empty, after the loop below has emptied it.
		require_once ABSPATH . 'wp-admin/includes/class-wp-filesystem-base.php';
		require_once ABSPATH . 'wp-admin/includes/class-wp-filesystem-direct.php';
		$bblocks_filesystem = new WP_Filesystem_Direct( null );
		foreach ( $bblocks_folders as list( $bblocks_dir, $bblocks_root ) ) {
			$bblocks_real = realpath( $bblocks_dir );
			if ( ! $bblocks_real || ! $bblocks_root || 0 !== strpos( $bblocks_real, $bblocks_root . DIRECTORY_SEPARATOR ) || ! is_dir( $bblocks_real ) ) {
				continue;
			}
			try {
				$bblocks_items = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $bblocks_real, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
				foreach ( $bblocks_items as $bblocks_item ) {
					if ( $bblocks_item->isDir() && ! $bblocks_item->isLink() ) {
						$bblocks_filesystem->rmdir( $bblocks_item->getPathname() );
					} else {
						wp_delete_file( $bblocks_item->getPathname() );
					}
				}
			} catch ( UnexpectedValueException $bblocks_error ) {
				continue; // A folder that cannot be read is left as it is.
			}
			$bblocks_filesystem->rmdir( $bblocks_real );
		}
		if ( is_dir( trailingslashit( $bblocks_uploads['basedir'] ) . 'b-blocks' ) ) {
			$bblocks_filesystem->rmdir( trailingslashit( $bblocks_uploads['basedir'] ) . 'b-blocks' ); // only when empty
		}

		foreach ( $bblocks_options as $bblocks_option ) {
			delete_option( $bblocks_option );
		}

		delete_post_meta_by_key( 'bBlocksCursorData' );
		delete_post_meta_by_key( '_bblocks_missing_alt' );

		foreach ( $bblocks_cron as $bblocks_hook ) {
			wp_unschedule_hook( $bblocks_hook );
		}

		foreach ( $bblocks_transients as $bblocks_prefix ) {
			$bblocks_like = $wpdb->esc_like( $bblocks_prefix ) . '%';
			$wpdb->query( $wpdb->prepare( "DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s", '_transient_' . $bblocks_like, '_transient_timeout_' . $bblocks_like ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		}
		// With a persistent object cache (Redis, Memcached) transients live there and their names (hashed IPs,
		// addresses, form ids) cannot be listed. They are left to expire: emptying the cache's whole transient group
		// would also delete every other plugin's transients.
	} else {
		// Data that is still there, not a site that never used bBlocks.
		$bblocks_keeps = $bblocks_keeps || false !== get_option( 'bBlocksSettings' ) || false !== get_option( 'bblocks_form_entries_renamed' );
	}

	if ( $bblocks_site ) {
		restore_current_blog();
	}
}

if ( $bblocks_deletes && ! $bblocks_keeps ) {
	// The first two are email confirmation / approval markers of Register forms (bBlocks Pro): without the plugin they mean nothing.
	foreach ( [ '_bblocks_verify', '_bblocks_pending', 'bblocks_promo_banner_dismissed_permanent', 'bblocks_google_fonts_notice_dismissed', 'bblocks_template_favorites', 'bblocks_pro_paused_dismissed' ] as $bblocks_meta ) {
		delete_metadata( 'user', 0, $bblocks_meta, '', true );
	}
}