<?php

namespace BBlocks\Inc;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class RegisterBlocks
{
	function __construct()
	{
		add_action( 'init', [$this, 'registerBlocks'] );
		add_filter( 'block_categories_all', [$this, 'registerCategories'] );
		add_filter( 'block_type_metadata', [$this, 'demoFiles'] );
		add_filter( 'content_save_pre', [$this, 'customCSS'] );
	}

	/**
	 * Custom CSS (the addCSS field of the Button, Countdown and PDF Embed blocks) goes onto the page as it is written.
	 * Like core's own HTML filter, only users who may post unfiltered HTML (administrators and editors) keep it:
	 * for anyone else it is taken out when the post is saved. Content that is already saved is not changed.
	 */
	function customCSS( $content )
	{
		if ( ! is_string( $content ) || false === strpos( $content, 'addCSS' ) || current_user_can( 'unfiltered_html' ) ) {
			return $content;
		}

		$changed = false;
		$blocks  = $this->removeCustomCSS( parse_blocks( wp_unslash( $content ) ), $changed );

		return $changed ? wp_slash( serialize_blocks( $blocks ) ) : $content;
	}

	private function removeCustomCSS( $blocks, &$changed )
	{
		foreach ( $blocks as $i => $block ) {
			if ( ! empty( $block['attrs']['addCSS'] ) && 0 === strpos( (string) $block['blockName'], 'b-blocks/' ) ) {
				unset( $blocks[ $i ]['attrs']['addCSS'] );
				$changed = true;
			}

			if ( ! empty( $block['innerBlocks'] ) ) {
				$blocks[ $i ]['innerBlocks'] = $this->removeCustomCSS( $block['innerBlocks'], $changed );
			}
		}

		return $blocks;
	}

	function registerBlocks()
	{
		$disabledBlocks = BlocksList::disabled();

		// A font chosen in a block's Typography settings loads from Google Fonts only after an administrator
		// turned on Settings → Privacy → Load Google Fonts. Then a script handle without a file prints
		// window.bBlocksGoogleFonts once, before the page scripts (each depends on it, below), and they pass it
		// to bpl-tools' setGoogleFonts(). While it is off nothing is printed and no page asks Google for a font.
		$googleFonts = \BBlocksSettings::googleFonts();
		if ( $googleFonts ) {
			wp_register_script( 'b-blocks-google-fonts', false, [], B_BLOCKS_VERSION, true );
			wp_add_inline_script( 'b-blocks-google-fonts', 'window.bBlocksGoogleFonts = true;' );
		}

		foreach ( BlocksList::all() as $block ) {
			$dir = B_BLOCKS_DIR_PATH . "build/$block";

			// The dashboard toggles and the editor bundle both key off the
			// block's NAME, which is not always its directory — data-table is
			// registered as b-blocks/table. Matching on the directory alone
			// leaves such a block registered server-side after it has been
			// disabled, so both keys are checked.
			$name = $this->blockName( $dir, $block );
			$keys = array_unique( [ $name, "b-blocks/$block" ] );

			if ( array_intersect( $keys, $disabledBlocks ) ) {
				continue;
			}

			$registered = register_block_type( $dir );

			// Every block shares one editor bundle, so the per-block handle is
			// dropped to keep it from being loaded again — leaving them all in
			// place runs the bundle once per block, re-registering every
			// inline format.
			$handle = ( $registered instanceof \WP_Block_Type ) ? $registered->name : $name;
			wp_deregister_script( generate_block_asset_handle( $handle, 'editorScript' ) );

			// Page scripts that use @wordpress/i18n (wp-i18n in their view.asset.php) read their strings from
			// languages/b-blocks-<locale>-<md5>.json. Core registers block.json scripts without a path, which
			// only looks in WP_LANG_DIR. Scripts without wp-i18n are left alone: this call would add it to them.
			if ( $registered instanceof \WP_Block_Type ) {
				foreach ( $registered->view_script_handles as $view_handle ) {
					$view_script = wp_scripts()->query( $view_handle, 'registered' );
					if ( $view_script && in_array( 'wp-i18n', $view_script->deps, true ) ) {
						wp_set_script_translations( $view_handle, 'b-blocks', B_BLOCKS_DIR_PATH . 'languages' );
					}
					if ( $view_script && $googleFonts && ! in_array( 'b-blocks-google-fonts', $view_script->deps, true ) ) {
						$view_script->deps[] = 'b-blocks-google-fonts';
					}
				}
			}
		}

		// The Form and Input Field blocks show their messages in the browser. They are translated here
		// (formText()) and printed once as window.bBlocksFormText, so the page scripts need no
		// @wordpress/i18n (no wp-i18n / wp-hooks on the page). A script handle without a file carries
		// the object; both page scripts depend on it, so it prints once, before them.
		wp_register_script( 'b-blocks-form-text', false, [], B_BLOCKS_VERSION, true );
		foreach ( [ 'b-blocks/form-builder', 'b-blocks/input-field' ] as $form_block ) {
			$view_handle = generate_block_asset_handle( $form_block, 'viewScript' );
			$view_script = wp_scripts()->query( $view_handle, 'registered' );
			if ( $view_script && ! in_array( 'b-blocks-form-text', $view_script->deps, true ) ) {
				$view_script->deps[] = 'b-blocks-form-text';
			}
		}
		add_action( 'wp_enqueue_scripts', [ $this, 'printFormText' ] );
		// The editor shows the same texts (LeadForm.js and the field components run there too).
		add_action( 'enqueue_block_editor_assets', [ $this, 'printFormText' ], 20 );
	}

	/**
	 * Adds window.bBlocksFormText: to the page-script handle above on the page, and before the
	 * shared editor bundle in the editor.
	 */
	function printFormText()
	{
		$data = 'window.bBlocksFormText = ' . wp_json_encode( self::formText(), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS ) . ';';
		if ( doing_action( 'enqueue_block_editor_assets' ) ) {
			wp_add_inline_script( 'b-blocks-index-script', $data, 'before' );
		} else {
			wp_add_inline_script( 'b-blocks-form-text', $data );
		}
	}

	/**
	 * The texts the Form and Input Field blocks show in the browser (page and editor). The scripts
	 * keep the English text of each key as a fallback; placeholders (%s, %1$s) are filled there.
	 */
	public static function formText()
	{
		return [
			'recaptcha'       => __( 'Protected by reCAPTCHA', 'b-blocks' ),
			'privacy'         => __( 'Privacy', 'b-blocks' ),
			'terms'           => __( 'Terms', 'b-blocks' ),
			'checkFields'     => __( 'Please check the highlighted fields.', 'b-blocks' ),
			'completeCheck'   => __( 'Please complete the security check.', 'b-blocks' ),
			'checkNotLoaded'  => __( 'The security check could not load. Please allow Google reCAPTCHA on this site (for example turn off an ad blocker), reload the page and try again.', 'b-blocks' ),
			'wentWrong'       => __( 'Something went wrong.', 'b-blocks' ),
			// The Form block's saved default error message (block.json message.error.default): shown translated
			// while a form still has this exact default.
			'errorDefault'    => __( 'Something went wrong!', 'b-blocks' ),
			// Email fields whose saved Invalid Message is empty (the block default) show this instead of nothing.
			'emailInvalid'    => __( 'Please enter a valid email address.', 'b-blocks' ),
			// Login form: WordPress refused the email, username or password (shown on that field).
			'incorrectEmail'    => __( 'Incorrect email', 'b-blocks' ),
			'incorrectUsername' => __( 'Incorrect username', 'b-blocks' ),
			'incorrectPassword' => __( 'Incorrect password', 'b-blocks' ),
			// Register form: the Terms and Conditions box is not ticked (also the server's message).
			'acceptTerms'       => __( 'Please accept the terms and conditions.', 'b-blocks' ),
			// Login / Register texts still at their English default (block.json, the editor's starting texts): shown
			// translated by BForm.js. A text the author typed is shown as typed.
			'authSubmit'        => __( 'Submit', 'b-blocks' ),
			'notRegistered'     => __( 'Not registered yet?', 'b-blocks' ),
			'createAccount'     => __( 'Create an Account', 'b-blocks' ),
			'haveAccount'       => __( 'Already have an account?', 'b-blocks' ),
			'signIn'            => __( 'Sign In', 'b-blocks' ),
			'termsAccept'       => __( 'I Accept', 'b-blocks' ),
			'termsLink'         => __( 'the Terms and Conditions.', 'b-blocks' ),
			'loginDone'         => __( 'Login completed successfully!', 'b-blocks' ),
			'registerDone'      => __( 'Registration completed successfully!', 'b-blocks' ),
			// Login: the "Forgot password?" link's default text (also AuthOptions.php), for the editor preview.
			'forgotPassword'    => __( 'Forgot password?', 'b-blocks' ),
			// Password field: the rules a password must follow (only the ones turned on are listed).
			/* translators: %s: list of rules, e.g. "at least 8 characters, a number". */
			'passRules'         => __( 'Your password needs %s.', 'b-blocks' ),
			/* translators: %s: number of characters. */
			'passLength'        => __( 'at least %s characters', 'b-blocks' ),
			'passNumber'        => __( 'a number', 'b-blocks' ),
			'passUpper'         => __( 'an uppercase letter', 'b-blocks' ),
			'passLower'         => __( 'a lowercase letter', 'b-blocks' ),
			'passSpecial'       => __( 'a special character', 'b-blocks' ),
			// Password strength (default texts of the strength line).
			'strengthVeryWeak'  => __( 'Very Weak', 'b-blocks' ),
			'strengthWeak'      => __( 'Weak Password', 'b-blocks' ),
			'strengthMedium'    => __( 'Medium Password', 'b-blocks' ),
			'strengthStrong'    => __( 'Strong Password', 'b-blocks' ),
			'leaveEmpty'      => __( 'Leave this field empty', 'b-blocks' ),
			/* translators: %s: field name. */
			'hiddenField'     => __( 'Hidden field: %s', 'b-blocks' ),
			'other'           => __( 'Other', 'b-blocks' ),
			// The Input Field block's own defaults, shown translated while a field still has them.
			'fieldLabel'      => __( 'Input Field Label', 'b-blocks' ),
			'fieldPlaceholder' => __( 'Placeholder...', 'b-blocks' ),
			'select'          => __( 'Select…', 'b-blocks' ),
			// Built-in field messages (Input Field ruleDefaults), used when a field has no message of its own.
			'rules'           => [
				'missing'   => __( 'This field is required.', 'b-blocks' ),
				'invalid'   => __( 'Please enter a valid value.', 'b-blocks' ),
				/* translators: %s: minimum number of characters. */
				'minLength' => __( 'Please enter at least %s characters.', 'b-blocks' ),
				/* translators: %s: maximum number of characters. */
				'maxLength' => __( 'Please enter no more than %s characters.', 'b-blocks' ),
				'pattern'   => __( 'Please match the requested format.', 'b-blocks' ),
				'match'     => __( 'The values do not match.', 'b-blocks' ),
				'domain'    => __( 'This email domain is not allowed.', 'b-blocks' ),
				/* translators: %s: the lowest value allowed. */
				'min'       => __( 'The value must be %s or more.', 'b-blocks' ),
				/* translators: %s: the highest value allowed. */
				'max'       => __( 'The value must be %s or less.', 'b-blocks' ),
				'step'      => __( 'Please enter a valid step value.', 'b-blocks' ),
				/* translators: %s: minimum number of options. */
				'minSelect' => __( 'Please select at least %s options.', 'b-blocks' ),
				/* translators: %s: maximum number of options. */
				'maxSelect' => __( 'Please select no more than %s options.', 'b-blocks' ),
			],
		];
	}

	/**
	 * The name block.json registers the block under. Falls back to the
	 * directory-derived name when the metadata cannot be read.
	 */
	private function blockName( $dir, $block )
	{
		$file = "$dir/block.json";

		if ( file_exists( $file ) ) {
			$metadata = wp_json_file_decode( $file, [ 'associative' => true ] );

			if ( ! empty( $metadata['name'] ) ) {
				return $metadata['name'];
			}
		}

		return "b-blocks/$block";
	}

	/**
	 * The demo files of the Lottie Player, 3D Viewer and Service blocks ship in assets/ (nothing loads from another server).
	 * block.json can't hold this site's plugin URL, so it is set as their default here; the editor
	 * reads the same defaults from the server. A block that keeps the default stores no URL, so it
	 * follows the site when it moves.
	 */
	function demoFiles( $metadata )
	{
		$name = $metadata['name'] ?? '';

		if ( 'b-blocks/lottie-player' === $name && isset( $metadata['attributes']['file'] ) ) {
			$metadata['attributes']['file']['default'] = B_BLOCKS_ASSETS . 'lottie/bouncing-ball.json';
		}

		if ( 'b-blocks/td-viewer' === $name && isset( $metadata['attributes']['model'], $metadata['attributes']['modelLink'] ) ) {
			$metadata['attributes']['model']['default']['url'] = B_BLOCKS_ASSETS . 'models/toy-train.glb';
			$metadata['attributes']['modelLink']['default']   = B_BLOCKS_ASSETS . 'models/toy-train.glb';
		}

		if ( 'b-blocks/service' === $name && isset( $metadata['attributes']['hoverBG']['default']['image'] ) ) {
			$metadata['attributes']['hoverBG']['default']['image']['url'] = B_BLOCKS_ASSETS . 'images/service-hover.svg';
		}

		return $metadata;
	}

	function registerCategories($categories)
	{
		return array_merge([
			[
				'slug' => 'bBlocks',
				'title' => __('bBlocks', 'b-blocks'),
			]
		], $categories);
	} // Register categories
}

new RegisterBlocks();

/**
 * ---------------------------------------------------------------------------
 * Kept from plugin.php, unchanged: wp_set_script_translations() calls for
 * blocks that are currently commented out of BlocksList::all(). They are
 * dead today; re-enable them alongside their block. Safe to delete.
 * ---------------------------------------------------------------------------
 */
// The newsletter-optin view.js uses @wordpress/i18n – register translations
// for the auto-generated view-script handle so frontend error/success strings
// are translatable. The handle is derived from the block name by WordPress core.
// if ( ! in_array( 'b-blocks/newsletter-optin', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-newsletter-optin-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The popup-optin view.js imports @wordpress/i18n for frontend
// validation / status strings, so its view-script handle needs
// translations registered.
// if ( ! in_array( 'b-blocks/popup-optin', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-popup-optin-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The floating-cta view.js imports @wordpress/i18n (__('Button') and __('Dismiss'))
// so its view-script handle also needs translations registered.
// if ( ! in_array( 'b-blocks/floating-cta', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-floating-cta-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The image-slider view.js imports @wordpress/i18n for lightbox aria-labels
// so its view-script handle needs translations registered.
// if ( ! in_array( 'b-blocks/image-slider', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-image-slider-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The testimonial-slider view.js imports @wordpress/i18n for the
// play/pause toggle aria-labels, so its view-script handle needs
// translations registered.
// if ( ! in_array( 'b-blocks/testimonial-slider', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-testimonial-slider-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The post-filter-grid view.js imports @wordpress/i18n for the
// aria-live status announcements, so its view-script handle needs
// translations registered.
// if ( ! in_array( 'b-blocks/post-filter-grid', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-post-filter-grid-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The post-masonry-grid view.js imports @wordpress/i18n for the
// aria-live status announcements, so its view-script handle needs
// translations registered.
// if ( ! in_array( 'b-blocks/post-masonry-grid', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-post-masonry-grid-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The woo-add-to-cart view.js uses @wordpress/i18n for the aria-live
// add-to-cart status announcements, so its view-script handle needs
// translations registered.
// if ( ! in_array( 'b-blocks/woo-add-to-cart', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-woo-add-to-cart-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The woo-mini-cart view.js uses @wordpress/i18n for the cart
// aria-label and aria-live announcements, so its view-script
// handle needs translations registered.
// if ( ! in_array( 'b-blocks/woo-mini-cart', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-woo-mini-cart-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The woo-best-sellers view.js imports @wordpress/i18n for the
// aria-live add-to-cart status announcements ("added to cart",
// error messages), so its view-script handle needs translations
// registered.
// if ( ! in_array( 'b-blocks/woo-best-sellers', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-woo-best-sellers-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The woo-featured-product view.js uses @wordpress/i18n for the
// aria-live add-to-cart status announcements, so its view-script
// handle needs translations registered.
// if ( ! in_array( 'b-blocks/woo-featured-product', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-woo-featured-product-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The woo-product-grid view.js carries no translation runtime: its strings are
// translated in PHP and shipped with the payload, so no script translations are
// registered for it.

// The woo-product-carousel view.js uses @wordpress/i18n for slide
// aria-live announcements and the add-to-cart status region, so its
// view-script handle needs translations registered.
// if ( ! in_array( 'b-blocks/woo-product-carousel', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-woo-product-carousel-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The sticky-sidebar view.js uses @wordpress/i18n for the scrollable
// sidebar aria-label, so its view-script handle needs translations registered.
// if ( ! in_array( 'b-blocks/sticky-sidebar', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-sticky-sidebar-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }

// The search-bar view.js imports @wordpress/i18n for the live-search
// no-results / aria-live result-count strings, so its view-script
// handle needs translations registered.
// if ( ! in_array( 'b-blocks/search-bar', $disabledBlocks ) ) {
// 	wp_set_script_translations(
// 		'b-blocks-search-bar-view-script',
// 		'b-blocks',
// 		B_BLOCKS_DIR_PATH . 'languages'
// 	);
// }
