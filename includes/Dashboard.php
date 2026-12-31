<?php
namespace BBlocks\Inc;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BBlocksDashboard{
	function __construct(){
		add_action('wp_ajax_bBlocksDisabledBlocks', [$this, 'bBlocksDisabledBlocks']);
		add_action( 'admin_enqueue_scripts', [$this, 'adminEnqueueScripts'] );
		add_action( 'admin_menu', [$this, 'adminMenu'] );
		add_action( 'admin_notices', [$this, 'googleFontsNotice'] );
		add_action( 'admin_post_bblocks_dismiss_fonts_notice', [$this, 'dismissGoogleFontsNotice'] );
	}

	public function bBlocksDisabledBlocks(){
		$nonce = sanitize_text_field( wp_unslash( $_POST['_wpnonce'] ?? '' ) );

		// The dashboard's blocksNonce (dashboardPage()).
		if( !wp_verify_nonce( $nonce, 'bblocks_utils' )){
			wp_send_json_error( __( 'Invalid Request', 'b-blocks' ) );
		}

		if (!current_user_can('manage_options')) {
			wp_send_json_error( __( 'Unauthorized', 'b-blocks' ) );
		}

		$data    = isset( $_POST['data'] ) ? json_decode( sanitize_text_field( wp_unslash( $_POST['data'] ) ), true ) : null;
		$db_data = get_option( 'bBlocksDisabledBlocks', [] );

		if ( ! isset( $data ) && $db_data ) {
			wp_send_json_success( $db_data );
		}

		// Sanitize: the value is an array of block-name strings (e.g. "b-blocks/alert").
		if ( is_array( $data ) ) {
			$data = array_values( array_map( 'sanitize_text_field', array_filter( $data, 'is_string' ) ) );
		} else {
			$data = [];
		}

		update_option( 'bBlocksDisabledBlocks', $data );
		wp_send_json_success( $data );
	}

	function adminEnqueueScripts( $hook ) {
		if( 'toplevel_page_b-blocks' === $hook ){
			wp_enqueue_media();

			wp_enqueue_style( 'b-blocks-dashboard-style', B_BLOCKS_BUILD . 'admin-dashboard.css', ['wp-components','wp-edit-blocks','wp-block-editor'], B_BLOCKS_VERSION );

			// Dependencies and version: the build's list (*.asset.php) plus the handles the code uses through globals.
			$asset = include B_BLOCKS_DIR_PATH . 'build/admin-dashboard.asset.php';
			wp_enqueue_script( 'b-blocks-dashboard-script', B_BLOCKS_BUILD . 'admin-dashboard.js', array_unique( array_merge( $asset['dependencies'], [ 'react', 'react-dom', 'wp-api', 'wp-util', 'wp-data', 'wp-components', 'wp-i18n', 'lodash',  'wp-media-utils', 'wp-core-data', 'wp-api-request', 'wp-element', 'wp-edit-post', 'wp-block-editor' ] ) ), $asset['version'], true );

			wp_set_script_translations( 'b-blocks-dashboard-script', 'b-blocks', B_BLOCKS_DIR_PATH . 'languages' );
		}
	}

	function adminMenu() {
		$menuIcon = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 500 500' fill='#fff'>
				<path d='M57.7 50.1c-.4 5.1-.7 25.7-.7 45.9v36.7l11.3.6c6.1.4 16 .7 22 .7H101v230H51v92.1l131.3-.4c141.5-.4 139.3-.3 164.1-5.8 44-9.7 76.7-33.5 88.7-64.4 5.8-14.8 7.2-24.5 6.6-46-.6-21-2.2-30-7.7-44.3-8.2-21.3-25.2-38.7-50.9-52l-11-5.8 6.7-2.9c14.7-6.4 32-20.7 41.1-33.8 12-17.5 17-40.5 14.2-65.9-2.6-23.4-9.8-41-22.6-54.6-20.2-21.4-45.9-31.7-92.8-36.9-11.9-1.3-34.1-1.6-137.3-2l-123.1-.4-.6 9.2zm229.5 87.1c6.6 3.1 13 9.3 16 15.7 1.9 4 2.2 6.3 2.3 17.1 0 11-.3 13.1-2.3 17.5-6.1 13.2-18 18.8-43.6 20.5-7.8.5-16.7 1-19.8 1H234v-75.1l23.8.3c23.3.3 23.8.3 29.4 3zm-10.9 141.4c18.1 4.1 28.4 13.6 31.8 29.6 1.7 7.7.6 24.1-2 30.9-6.3 16.4-22.6 23.6-55.3 24.6l-16.8.6V277h17.6c12.5 0 19.6.5 24.7 1.6z' />
			</svg>";

		add_menu_page(
			__( 'bBlocks', 'b-blocks' ),
			__( 'bBlocks', 'b-blocks' ),
			'manage_options',
			'b-blocks',
			'',
			// No position: WordPress adds it after the core menus, never on top of one (20 was Pages).
			'data:image/svg+xml;base64,' . base64_encode( $menuIcon )
		);
		add_submenu_page(
			'b-blocks',
			__( 'Dashboard', 'b-blocks' ),
			__( 'Dashboard', 'b-blocks' ),
			'manage_options',
			'b-blocks',
			[$this, 'dashboardPage']
		);
	}

	// Google Fonts load only after an administrator turns them on (Settings → Privacy & Data, WordPress.org
	// guideline 7). A site with a font chosen in a block is told why that font may not show: on the
	// bBlocks page only, while the setting is off, until this administrator dismisses it.
	public function googleFontsNotice() {
		$screen = get_current_screen();
		if ( ! $screen || 'toplevel_page_b-blocks' !== $screen->id || ! current_user_can( 'manage_options' ) || \BBlocksSettings::googleFonts() || get_user_meta( get_current_user_id(), 'bblocks_google_fonts_notice_dismissed', true ) ) {
			return;
		}

		global $wpdb;
		$hasFont = $wpdb->get_var( $wpdb->prepare(
			"SELECT ID FROM {$wpdb->posts} WHERE post_status IN ( 'publish', 'future', 'draft', 'pending', 'private' ) AND ( ( post_content LIKE %s AND post_content LIKE %s ) OR post_content LIKE %s OR post_content LIKE %s ) LIMIT 1",
			'%' . $wpdb->esc_like( '<!-- wp:b-blocks/' ) . '%',
			'%' . $wpdb->esc_like( '"fontFamily":"' ) . '%',
			// These two have a Google font as their default (Roboto, Open Sans), which is not saved in the post.
			'%' . $wpdb->esc_like( '<!-- wp:b-blocks/posts ' ) . '%',
			'%' . $wpdb->esc_like( '<!-- wp:b-blocks/testimonials ' ) . '%'
		) );
		if ( ! $hasFont ) {
			return;
		}
		?>
		<div class="notice notice-info">
				<p><strong><?php esc_html_e( 'bBlocks loads Google Fonts only after you allow it.', 'b-blocks' ); ?></strong> <?php esc_html_e( 'Until an administrator turns on Load Google Fonts, a font chosen in a block\'s Typography settings, and the default font of the Posts and Testimonials blocks, shows only if your theme or the visitor\'s device has it.', 'b-blocks' ); ?></p>
				<p>
					<a class="button button-primary" href="<?php echo esc_url( admin_url( 'admin.php?page=b-blocks#/settings/privacy' ) ); ?>"><?php esc_html_e( 'Open the Google Fonts setting', 'b-blocks' ); ?></a>
					<a class="button" href="<?php echo esc_url( wp_nonce_url( admin_url( 'admin-post.php?action=bblocks_dismiss_fonts_notice' ), 'bblocks_dismiss_fonts_notice' ) ); ?>"><?php esc_html_e( 'Dismiss', 'b-blocks' ); ?></a>
				</p>
			</div>
			<?php
	}

	public function dismissGoogleFontsNotice() {
		check_admin_referer( 'bblocks_dismiss_fonts_notice' );
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Sorry, you are not allowed to do that.', 'b-blocks' ), 403 );
		}

		update_user_meta( get_current_user_id(), 'bblocks_google_fonts_notice_dismissed', 1 );
		wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'admin.php?page=b-blocks' ) );
		exit;
	}

	function dashboardPage(){ ?>
		<div id='bBlocksDashboard' data-info='<?php echo esc_attr( \BBlocks\Inc\Sanitize::json([
			'version' => B_BLOCKS_VERSION,
			// The dashboard's own requests: API keys, Site Scanner, Performance, Custom Cursor.
			'nonce' => wp_create_nonce( 'bblocks_dashboard' ),
			// The Blocks page: which blocks are turned off.
			'blocksNonce' => wp_create_nonce( 'bblocks_utils' ),
			'dirUrl' => B_BLOCKS_DIR_URL,
			'adminUrl' => admin_url(),
			'uninstallNonce' => wp_create_nonce( 'bblocks_uninstall_option' )
		]) ); ?>'></div>
		<?php }
}
new BBlocksDashboard();
