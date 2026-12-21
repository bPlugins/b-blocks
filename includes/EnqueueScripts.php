<?php
if ( !defined( 'ABSPATH' ) ) { exit; }

class BBlocksEnqueueScripts{
	function __construct(){
		add_action( 'enqueue_block_editor_assets', [$this, 'enqueueBlockEditorAssets'] );
		add_action( 'enqueue_block_assets', [$this, 'enqueueBockAssets'] );
		add_action( 'wp_enqueue_scripts', [$this, 'enqueueScripts'] );
		add_filter( 'wp_script_attributes', [$this, 'scriptAttributes'] );
	}

	function enqueueBlockEditorAssets(){
		// Dependencies and version: the build's list (*.asset.php) plus the handles the code uses through globals.
		$asset = include B_BLOCKS_DIR_PATH . 'build/template-library.asset.php';
		wp_enqueue_script( 'b-blocks-template-library-script', B_BLOCKS_BUILD . 'template-library.js', array_unique( array_merge( $asset['dependencies'], [ 'wp-api', 'wp-block-editor', 'wp-blocks', 'wp-components', 'wp-data', 'wp-dom-ready', 'wp-i18n', 'wp-util', 'react', 'react-dom' ] ) ), $asset['version'], false );
		wp_set_script_translations( 'b-blocks-template-library-script', 'b-blocks', B_BLOCKS_DIR_PATH . 'languages' );
		// The library contacts templates.bplugins.com only after an administrator connected it (Connect in the
		// library, or Settings → Privacy). It has its own nonce: includes/Templates/Templates.php checks it.
		wp_add_inline_script( 'b-blocks-template-library-script', 'window.bBlocksTemplateLibrary = ' . wp_json_encode( [
			'nonce'      => wp_create_nonce( 'bblocks_templates' ),
			'granted'    => BBlocksSettings::templateConsent(),
			'canGrant'   => current_user_can( 'manage_options' ),
		] ) . ';', 'before' );

		wp_enqueue_style( 'b-blocks-template-library-style', B_BLOCKS_BUILD . 'template-library.css', [], B_BLOCKS_VERSION );

		$asset = include B_BLOCKS_DIR_PATH . 'build/index.asset.php';
		wp_enqueue_script( 'b-blocks-index-script', B_BLOCKS_BUILD . 'index.js', array_unique( array_merge( $asset['dependencies'], [ 'wp-api', 'wp-blob', 'wp-block-editor', 'wp-blocks', 'wp-components', 'wp-compose', 'wp-data', 'wp-date', 'wp-element', 'wp-i18n', 'wp-rich-text', 'wp-util', 'jquery', 'jquery-ui-draggable', 'bblocks-reveal', 'bblocks-model-viewer', 'bblocks-easy-ticker', 'bblocks-dotlottie-player', 'bblocks-chartjs', 'bblocks-plyr', 'bblocks-goodshare' ] ) ), $asset['version'], false );
		wp_set_script_translations( 'b-blocks-index-script', 'b-blocks', B_BLOCKS_DIR_PATH . 'languages' );

		// Settings → Privacy → Load Google Fonts, for the blocks' Typography controls (setGoogleFonts() in src/index.js).
		// While it is off, administrators get a link to the setting in place of the "Load Google Font" toggle.
		$googleFonts = BBlocksSettings::googleFonts();
		wp_add_inline_script( 'b-blocks-index-script', sprintf(
			'window.bBlocksGoogleFonts = %s; window.bBlocksGoogleFontsUrl = %s;',
			wp_json_encode( $googleFonts ),
			wp_json_encode( ! $googleFonts && current_user_can( 'manage_options' ) ? admin_url( 'admin.php?page=b-blocks#/settings/privacy' ) : '' )
		), 'before' );
		
		$disabledBlocks = get_option( 'bBlocksDisabledBlocks', [] );
		$disabledBlocks = is_array( $disabledBlocks ) ? $disabledBlocks : [];
		wp_localize_script( 'b-blocks-index-script', 'bBlocksDisabledBlocks', $disabledBlocks );

		// `canUnfilteredHtml` gates the HTML block's script activation in the
		// editor preview (see src/html/Components/hooks/useRunJs.js). Note
		// that wp_localize_script() casts scalars to strings, so this
		// arrives in JS as '1' or '' - read it for truthiness, not === true.
		wp_localize_script( 'b-blocks-index-script', 'bBlocksGlobal', [
			'assetsUrl'         => B_BLOCKS_ASSETS,
			'canUnfilteredHtml' => current_user_can( 'unfiltered_html' ),
			// The nonce for the blocks' editor requests (Woo product previews and search). Editors can't
			// read bBlocksUtils from /wp/v2/settings, which only administrators may read; each handler
			// still checks its own capability.
			'nonce'             => wp_create_nonce( 'bblocks_editor' ),
			// Links from block settings to the bBlocks dashboard (any install folder, any admin path).
			'adminUrl'          => admin_url(),
			// QR Code: what the code holds until a link is set, as render.php does.
			'homeUrl'           => home_url( '/' ),
			// GIF block: the administrator's GIPHY key (Settings → Integration). The editor's browser sends it to GIPHY.
			'giphyKey'          => get_option( 'bBlocksApiKeys', [] )['giphy']['key'] ?? '',
		] );

		wp_enqueue_style( 'b-blocks-index-style', B_BLOCKS_BUILD . 'index.css', [ 'bblocks-font-awesome', 'b-blocks-style' ], B_BLOCKS_VERSION );

		// Document Embed / Library: the texts their shared preview components read (labels.<key>), the same map
		// the page gets, so the editor preview shows exactly what visitors see.
		class_exists( 'BBlocksDocumentEmbedHandler' ) && wp_add_inline_script( 'b-blocks-index-script', 'window.bBlocksDocumentLabels = ' . wp_json_encode( BBlocksDocumentEmbedHandler::labels(), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE ) . ';', 'before' );
	}

	function enqueueBockAssets(){
		wp_register_script( 'bblocks-easy-ticker', B_BLOCKS_ASSETS . 'js/easy-ticker.min.js', [ 'jquery' ], '3.2.1', true ); // Posts
		wp_register_script( 'bblocks-dotlottie-player', B_BLOCKS_ASSETS . 'js/dotlottie-player.js', [], '1.4.0-bblocks2', true ); // Lottie Player (-bblocks2: expressions off, see the file header)
		// The editor content is in an iframe, which only gets scripts enqueued here. Load the Lottie player there too,
		// otherwise the Lottie Player block cannot render in the editor (a player made by the parent window cannot style itself inside the iframe).
		if ( is_admin() ) {
			wp_enqueue_script( 'bblocks-dotlottie-player' );
		}
		wp_register_script( 'bblocks-chartjs', B_BLOCKS_ASSETS . 'js/chart.min.js', [], '4.6.3', true ); // Chart
		wp_register_script( 'bblocks-plyr', B_BLOCKS_ASSETS . 'js/plyr.js', [], '3.8.5', true ); // Video
		// Plyr's icons and blank video come from this plugin, never from cdn.plyr.io.
		wp_add_inline_script( 'bblocks-plyr', 'if ( window.Plyr ) { Plyr.defaults.iconUrl = ' . wp_json_encode( B_BLOCKS_ASSETS . 'plyr.svg' ) . '; Plyr.defaults.blankVideo = ' . wp_json_encode( B_BLOCKS_ASSETS . 'plyr-blank.mp4' ) . '; }' );
		wp_register_script( 'bblocks-goodshare', B_BLOCKS_ASSETS . 'js/goodshare.min.js', [], '6.3.0', true ); // Social Share
		wp_register_script( 'bblocks-model-viewer', B_BLOCKS_ASSETS . 'js/model-viewer.min.js', [], '4.4.0', true ); // 3D Viewer
		// model-viewer reads these when it loads: the Draco and KTX2 decoders come from this plugin, never from gstatic.com.
		wp_add_inline_script( 'bblocks-model-viewer', 'self.ModelViewerElement = Object.assign( self.ModelViewerElement || {}, ' . wp_json_encode( [
			'dracoDecoderLocation'   => B_BLOCKS_ASSETS . 'js/model-viewer/draco/',
			'ktx2TranscoderLocation' => B_BLOCKS_ASSETS . 'js/model-viewer/basis/',
			// Lottie textures are not used by the block and their loader is not shipped: set so the library's own CDN address is never used.
			'lottieLoaderLocation'   => B_BLOCKS_ASSETS . 'js/model-viewer/',
		] ) . ' );', 'before' );
		wp_register_script( 'bblocks-reveal', B_BLOCKS_ASSETS . 'js/bblocks-reveal.js', [], B_BLOCKS_VERSION, true ); // Button + Advanced → Animation entrance effects (own code, replaced AOS)
		wp_register_script( 'bblocks-peekbox', B_BLOCKS_ASSETS . 'js/peekbox.umd.js', [], '1.1.1', true ); // Image Gallery (lightbox)

		//Accordion

		wp_register_style( 'bblocks-font-awesome', B_BLOCKS_ASSETS . 'css/font-awesome.min.css', [], '6.7.2' ); // Icon
		wp_register_style( 'bblocks-animate', B_BLOCKS_ASSETS . 'css/animate.min.css', [], '4.1.1' ); // Animated Text (animate.compat.css: class names without animate__)
		// Names Animate.css 4 changed (shake → shakeX / shakeY, lightSpeedIn/Out → …Right): text saved with the old
		// names keeps the same movement.
		wp_add_inline_style( 'bblocks-animate', '.animated.shake{animation-name:shakeX}.animated.lightSpeedIn{animation-name:lightSpeedInRight;animation-timing-function:ease-out}.animated.lightSpeedOut{animation-name:lightSpeedOutRight;animation-timing-function:ease-in}' );
		wp_register_style( 'bblocks-plyr', B_BLOCKS_ASSETS . 'css/plyr.css', [], '3.8.5' ); // Video
		wp_register_style( 'bblocks-reveal', B_BLOCKS_ASSETS . 'css/bblocks-reveal.css', [], B_BLOCKS_VERSION ); // Button + Advanced → Animation
		wp_register_style( 'bblocks-peekbox', B_BLOCKS_ASSETS . 'css/peekbox.css', [], '1.1.1' ); // Image Gallery (lightbox)

		wp_enqueue_style( 'b-blocks-style', B_BLOCKS_BUILD . 'script.css', [], B_BLOCKS_VERSION ); // Style
	}

	function enqueueScripts(){
		// No dependencies on purpose: advanced.asset.php lists react only because the Mask shape SVGs are imported
		// through svgr (getCSS uses their URL, never React), and React must not load on every page. The version comes
		// from that file, so browsers fetch the script again only when it changes.
		$asset_file = B_BLOCKS_DIR_PATH . 'build/advanced.asset.php';
		$asset      = file_exists( $asset_file ) ? require $asset_file : [];
		wp_enqueue_script( 'b-blocks-advanced-script', B_BLOCKS_BUILD . 'advanced.js', [], $asset['version'] ?? B_BLOCKS_VERSION, true );
	}

	// model-viewer is an ES module.
	function scriptAttributes( $attributes ){
		if ( 'bblocks-model-viewer-js' === ( $attributes['id'] ?? '' ) ) {
			$attributes['type'] = 'module';
		}
		return $attributes;
	}
}
new BBlocksEnqueueScripts();
