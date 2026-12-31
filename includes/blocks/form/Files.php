<?php
/**
 * Contact & Lead forms: files already stored with form entries (uploads/bblocks-forms/).
 *
 * Storing new uploads is Pro (ProFields.php, premium only). What is here is in the free plugin too,
 * so a site that used Pro and went back to the free plugin can still download its files, and
 * deleting an entry (dashboard, privacy eraser, retention, uninstall) still deletes them:
 *   - admin-only download (admin-post.php?action=bblocks_form_file),
 *   - file deletion together with the entry,
 *   - a Site Health check that the folder is really private.
 *
 * @package bBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}


class BBlocksFormFiles {

	const UPLOAD_DIR = 'bblocks-forms';

	public function __construct() {
		add_action( 'before_delete_post', [ __CLASS__, 'delete_entry_files' ] );
		add_action( 'admin_post_bblocks_form_file', [ __CLASS__, 'download' ] );
		add_filter( 'site_status_tests', [ __CLASS__, 'health_tests' ] );
	}

	public static function base_dir() {
		$uploads = wp_upload_dir( null, false );
		return trailingslashit( $uploads['basedir'] ) . self::UPLOAD_DIR;
	}

	/** Creates the private folder with its deny-all rules once. */
	public static function ensure_base() {
		$base = self::base_dir();
		if ( ! wp_mkdir_p( $base ) ) {
			return '';
		}
		if ( ! file_exists( $base . '/.htaccess' ) ) {
			file_put_contents( $base . '/.htaccess', "# bBlocks form uploads: never served directly.\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
		}
		if ( ! file_exists( $base . '/index.php' ) ) {
			file_put_contents( $base . '/index.php', "<?php\n// Silence is golden.\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
		}
		return $base;
	}

	/** Absolute path of a stored file, only when it really is inside the private folder. */
	private static function stored_path( $relative ) {
		$base = realpath( self::base_dir() );
		$path = realpath( self::base_dir() . '/' . ltrim( (string) $relative, '/' ) );
		return ( $base && $path && 0 === strpos( $path, $base . DIRECTORY_SEPARATOR ) && is_file( $path ) ) ? $path : '';
	}

	/** Deleting an entry (dashboard, privacy eraser, retention) deletes its files. */
	public static function delete_entry_files( $post_id ) {
		if ( 'bblocks_form_entry' !== get_post_type( $post_id ) ) {
			return;
		}
		// Local files only, so the direct filesystem class, never FTP credentials.
		require_once ABSPATH . 'wp-admin/includes/class-wp-filesystem-base.php';
		require_once ABSPATH . 'wp-admin/includes/class-wp-filesystem-direct.php';
		$filesystem = new WP_Filesystem_Direct( null );
		foreach ( (array) get_post_meta( $post_id, '_bblocks_fields', true ) as $item ) {
			foreach ( (array) ( $item['files'] ?? [] ) as $file ) {
				$path = self::stored_path( $file['path'] ?? '' );
				if ( $path ) {
					wp_delete_file( $path );
					$filesystem->rmdir( dirname( $path ) ); // not recursive: the folder goes only when it is empty
				}
			}
		}
	}

	public static function download_url( $entry_id, $field, $index ) {
		return add_query_arg( [
			'action'   => 'bblocks_form_file',
			'entry'    => (int) $entry_id,
			'field'    => rawurlencode( $field ),
			'i'        => (int) $index,
			'_wpnonce' => wp_create_nonce( 'bblocks_form_file_' . (int) $entry_id ),
		], admin_url( 'admin-post.php' ) );
	}

	/** admin-post.php?action=bblocks_form_file: admins only, always a download (never shown inline). */
	public static function download() {
		$entry_id = absint( $_GET['entry'] ?? 0 );
		if ( ! current_user_can( 'manage_options' ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_GET['_wpnonce'] ?? '' ) ), 'bblocks_form_file_' . $entry_id ) ) {
			wp_die( esc_html__( 'Sorry, you are not allowed to download this file.', 'b-blocks' ), '', [ 'response' => 403 ] );
		}
		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- sanitized on this line, after it is decoded.
		$field  = is_string( $_GET['field'] ?? null ) ? sanitize_text_field( rawurldecode( wp_unslash( $_GET['field'] ) ) ) : '';
		$index  = absint( $_GET['i'] ?? 0 );
		$fields = 'bblocks_form_entry' === get_post_type( $entry_id ) ? (array) get_post_meta( $entry_id, '_bblocks_fields', true ) : [];
		$file   = $fields[ $field ]['files'][ $index ] ?? null;
		$path   = $file ? self::stored_path( $file['path'] ?? '' ) : '';
		if ( ! $path ) {
			wp_die( esc_html__( 'This file no longer exists.', 'b-blocks' ), '', [ 'response' => 404 ] );
		}
		nocache_headers();
		header( 'Content-Type: application/octet-stream' );
		header( 'X-Content-Type-Options: nosniff' );
		header( 'Content-Length: ' . filesize( $path ) );
		header( 'Content-Disposition: attachment; filename="' . str_replace( [ '"', "\r", "\n" ], '', sanitize_file_name( $file['name'] ?? 'file' ) ) . '"' );
		readfile( $path ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_readfile
		exit;
	}

	/* =================================================================
	 * Site Health: are uploaded files really private?
	 * ================================================================= */

	/** Only on sites where forms stored files: the deny-all .htaccess works on Apache only. */
	public static function health_tests( $tests ) {
		if ( is_dir( self::base_dir() ) ) {
			$tests['direct']['bblocks_form_uploads'] = [
				'label' => __( 'bBlocks form uploads are private', 'b-blocks' ),
				'test'  => [ __CLASS__, 'health_uploads' ],
			];
		}
		return $tests;
	}

	/** Writes a test file into the private folder and asks this site for it by its URL. */
	public static function health_uploads() {
		$result = [
			'label'       => __( 'bBlocks form uploads are private', 'b-blocks' ),
			'status'      => 'good',
			'badge'       => [ 'label' => __( 'Security', 'b-blocks' ), 'color' => 'blue' ],
			'description' => '<p>' . esc_html__( 'Files sent with bBlocks forms cannot be opened by their address; only administrators can download them from bBlocks → Submissions.', 'b-blocks' ) . '</p>',
			'test'        => 'bblocks_form_uploads',
		];
		$base = self::ensure_base();
		$name = 'health-' . wp_generate_password( 12, false, false ) . '.txt';
		if ( '' === $base || false === file_put_contents( $base . '/' . $name, 'bblocks' ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
			return $result;
		}
		$uploads = wp_upload_dir( null, false );
		$res     = wp_remote_get( trailingslashit( $uploads['baseurl'] ) . self::UPLOAD_DIR . '/' . $name, [ 'timeout' => 5, 'sslverify' => apply_filters( 'https_local_ssl_verify', false ), 'redirection' => 0 ] ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core hook, as WordPress's own loopback requests.
		wp_delete_file( $base . '/' . $name );
		// The folder as this site names it (uploads can be moved), from the WordPress folder and from the site address.
		$folder    = ltrim( str_replace( wp_normalize_path( ABSPATH ), '', wp_normalize_path( $base ) ), '/' ) . '/';
		$folderUrl = trailingslashit( (string) wp_parse_url( trailingslashit( $uploads['baseurl'] ) . self::UPLOAD_DIR, PHP_URL_PATH ) );

		if ( is_wp_error( $res ) ) {
			$result['status']      = 'recommended';
			$result['label']       = __( 'bBlocks could not check if form uploads are private', 'b-blocks' );
			$result['description'] = '<p>' . esc_html( sprintf( /* translators: %s: the folder of form uploads, such as wp-content/uploads/bblocks-forms/ */ __( 'This site could not request its own uploads folder. Make sure files in %s cannot be opened by their address.', 'b-blocks' ), $folder ) ) . '</p>';
		} elseif ( 200 === wp_remote_retrieve_response_code( $res ) && 'bblocks' === wp_remote_retrieve_body( $res ) ) {
			$result['status']      = 'critical';
			$result['label']       = __( 'Files sent with bBlocks forms can be opened by their address', 'b-blocks' );
			$result['description'] = '<p>' . esc_html( sprintf( /* translators: %s: the folder of form uploads, such as wp-content/uploads/bblocks-forms/ */ __( 'Your web server does not apply the .htaccess file of %s (for example nginx). Anyone who knows or guesses a file address can open it. Ask your host to block that folder; for nginx:', 'b-blocks' ), $folder ) ) . '</p><pre>' . esc_html( 'location ^~ ' . $folderUrl . ' { deny all; }' ) . '</pre>';
		}
		return $result;
	}
}

new BBlocksFormFiles();
