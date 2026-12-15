<?php
if ( !defined( 'ABSPATH' ) ) { exit; }

if( !class_exists('BBlocksEnqueueScripts') ){
	class BBlocksEnqueueScripts{
		function __construct(){
			add_action( 'enqueue_block_editor_assets', [$this, 'enqueueBlockEditorAssets'] );
			add_action( 'enqueue_block_assets', [$this, 'enqueueBockAssets'] );
			add_action( 'wp_enqueue_scripts', [$this, 'enqueueScripts'] );
			add_filter( 'script_loader_tag', [$this, 'scriptLoaderTag'], 10, 3 );
		}

		function enqueueBlockEditorAssets(){
			wp_enqueue_script( 'b-blocks-template-library-script', B_BLOCKS_BUILD . 'template-library.js', [ 'wp-api', 'wp-block-editor', 'wp-blocks', 'wp-components', 'wp-data', 'wp-dom-ready', 'wp-i18n', 'wp-util', 'react', 'react-dom' ], B_BLOCKS_VERSION, false );
			wp_set_script_translations( 'b-blocks-template-library-script', 'b-blocks', B_BLOCKS_DIR_PATH . 'languages' );
			// The library contacts templates.bplugins.com only after an administrator connected it (Connect in the
			// library, or Settings → Privacy). It has its own nonce: includes/Templates/Templates.php checks it.
			wp_add_inline_script( 'b-blocks-template-library-script', 'window.bBlocksTemplateLibrary = ' . wp_json_encode( [
				'nonce'      => wp_create_nonce( 'bblocks_templates' ),
				'granted'    => BBlocksSettings::templateConsent(),
				'canGrant'   => current_user_can( 'manage_options' ),
				'pricingUrl' => current_user_can( 'manage_options' ) ? admin_url( 'admin.php?page=b-blocks#/pricing' ) : 'https://bblockswp.com/pricing/',
			] ) . ';', 'before' );

			wp_enqueue_style( 'b-blocks-template-library-style', B_BLOCKS_BUILD . 'template-library.css', [], B_BLOCKS_VERSION );

			wp_enqueue_script( 'b-blocks-index-script', B_BLOCKS_BUILD . 'index.js', [ 'wp-api', 'wp-blob', 'wp-block-editor', 'wp-blocks', 'wp-components', 'wp-compose', 'wp-data', 'wp-date', 'wp-element', 'wp-i18n', 'wp-rich-text', 'wp-util', 'jquery', 'jquery-ui-draggable', 'aos', 'modelViewer', 'easyTicker', 'dotLottiePlayer', 'chartJS', 'plyr', 'textillate', 'goodShare' ], B_BLOCKS_VERSION, false );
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
				// The wp_ajax nonce for the blocks' editor requests (Woo product previews and search). Editors
				// can't read it from /wp/v2/settings (bBlocksUtils), which only administrators may read; each
				// handler still checks its own capability.
				'nonce'             => wp_create_nonce( 'wp_ajax' ),
			] );

			wp_enqueue_style( 'b-blocks-index-style', B_BLOCKS_BUILD . 'index.css', [ 'fontAwesome', 'b-blocks-style' ], B_BLOCKS_VERSION );

			// Document Embed / Library: the texts their shared preview components read (labels.<key>), the same map
			// the page gets, so the editor preview shows exactly what visitors see.
			class_exists( 'BBlocksDocumentEmbedHandler' ) && wp_add_inline_script( 'b-blocks-index-script', 'window.bBlocksDocumentLabels = ' . wp_json_encode( BBlocksDocumentEmbedHandler::labels(), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE ) . ';', 'before' );
		}

		function enqueueBockAssets(){
			wp_register_script( 'easyTicker', B_BLOCKS_ASSETS . 'js/easy-ticker.min.js', [ 'jquery' ], '3.2.1', true ); // Posts
			wp_register_script( 'dotLottiePlayer', B_BLOCKS_ASSETS . 'js/dotlottie-player.js', [], '1.5.7', true ); // Lottie Player
			// The editor content is in an iframe, which only gets scripts enqueued here. Load the Lottie player there too,
			// otherwise the Lottie Player block cannot render in the editor (a player made by the parent window cannot style itself inside the iframe).
			if ( is_admin() ) {
				wp_enqueue_script( 'dotLottiePlayer' );
			}
			wp_register_script( 'chartJS', B_BLOCKS_ASSETS . 'js/chart.min.js', [], '4.6.3', true ); // Chart
			wp_register_script( 'plyr', B_BLOCKS_ASSETS . 'js/plyr.js', [], '3.8.5', true ); // Video
			// Plyr's icons and blank video come from this plugin, never from cdn.plyr.io.
			wp_add_inline_script( 'plyr', 'if ( window.Plyr ) { Plyr.defaults.iconUrl = ' . wp_json_encode( B_BLOCKS_ASSETS . 'plyr.svg' ) . '; Plyr.defaults.blankVideo = ' . wp_json_encode( B_BLOCKS_ASSETS . 'plyr-blank.mp4' ) . '; }' );
			wp_register_script( 'textillate', B_BLOCKS_ASSETS . 'js/jquery.textillate.min.js', [ 'jquery' ], '0.6.1', true ); // Animated Text
			wp_register_script( 'goodShare', B_BLOCKS_ASSETS . 'js/goodshare.min.js', [], B_BLOCKS_VERSION, true ); // Social Share
			wp_register_script( 'modelViewer', B_BLOCKS_ASSETS . 'js/model-viewer.min.js', [], '4.4.0', true ); // 3D Viewer
			wp_register_script( 'aos', B_BLOCKS_ASSETS . 'js/aos.js', [], '3.0.0', true ); // Button
			wp_register_script( 'peekbox', B_BLOCKS_ASSETS . 'js/peekbox.umd.js', [], '1.1.1', true ); // Image Gallery (lightbox)
			wp_register_script( 'mailtoui', B_BLOCKS_ASSETS . 'js/mailtoui-min.js', [], '1.0.3.1', true ); // Mailto (1.0.3 without the credit link)

			//Accordion
			wp_register_script('zebra_accordion', B_BLOCKS_ASSETS . 'js/zebra_accordion.min.js', ['jquery'], B_BLOCKS_VERSION, true);

			wp_register_style( 'fontAwesome', B_BLOCKS_ASSETS . 'css/font-awesome.min.css', [], '6.4.2' ); // Icon
			wp_register_style( 'animate', B_BLOCKS_ASSETS . 'css/animate.min.css', [], '4.1.1' ); // Animated Text
			wp_register_style( 'plyr', B_BLOCKS_ASSETS . 'css/plyr.css', [], '3.8.5' ); // Video
			wp_register_style( 'aos', B_BLOCKS_ASSETS . 'css/aos.css', [], '3.0.0' ); // Button
			wp_register_style( 'peekbox', B_BLOCKS_ASSETS . 'css/peekbox.css', [], '1.1.1' ); // Image Gallery (lightbox)

			wp_enqueue_style( 'b-blocks-style', B_BLOCKS_BUILD . 'script.css', [], B_BLOCKS_VERSION ); // Style
		}

		function enqueueScripts(){
			wp_enqueue_script( 'b-blocks-advanced-script', B_BLOCKS_BUILD . 'advanced.js', [], B_BLOCKS_VERSION, true );
		}

		function scriptLoaderTag( $tag, $handle, $src ){
			if ( 'modelViewer' !== $handle ) {
				return $tag;
			}
			// model-viewer reads these when it loads: the Draco and KTX2 decoders come from this plugin, never from gstatic.com.
			$config = [
				'dracoDecoderLocation'   => B_BLOCKS_ASSETS . 'js/model-viewer/draco/',
				'ktx2TranscoderLocation' => B_BLOCKS_ASSETS . 'js/model-viewer/basis/',
			];
			$tag = '<script>self.ModelViewerElement = Object.assign( self.ModelViewerElement || {}, ' . wp_json_encode( $config ) . ' );</script>' . "\n";
			$tag .= '<script type="module" src="' . esc_url( $src ) . '"></script>';
			return $tag;
		}
	}
	new BBlocksEnqueueScripts();
}