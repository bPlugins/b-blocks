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
		add_filter( 'wp_insert_post_data', [$this, 'customCSS'], PHP_INT_MAX, 2 );
		add_filter( 'wp_insert_attachment_data', [$this, 'customCSS'], PHP_INT_MAX, 2 );
		add_filter( 'wp_insert_post_data', [$this, 'lottieFiles'], PHP_INT_MAX, 2 );
		add_filter( 'wp_insert_attachment_data', [$this, 'lottieFiles'], PHP_INT_MAX, 2 );
		// do_blocks() runs on the_content at priority 9: note whose post content is rendering around it.
		add_filter( 'the_content', [$this, 'contentStart'], 8 );
		add_filter( 'the_content', [$this, 'contentEnd'], 10 );
		// Content inside the page that is not the post's own: a template part, a block widget, a synced pattern.
		add_filter( 'widget_block_content', [$this, 'templateStart'], 8 );
		add_filter( 'widget_block_content', [$this, 'contentEnd'], 10 );
		add_filter( 'render_block_data', [$this, 'partStart'], 1 );
		add_filter( 'render_block_core/template-part', [$this, 'contentEnd'], PHP_INT_MAX );
		add_filter( 'render_block_core/block', [$this, 'contentEnd'], PHP_INT_MAX );
		add_filter( 'render_block_data', [$this, 'customCSSRender'] );
		add_filter( 'render_block_data', [$this, 'safeAddresses'] );
		add_filter( 'render_block', [$this, 'noEmptyAlign'], 10, 2 );
	}

	/** WordPress prints a bare "align" class for a block that has no alignment chosen: a name any theme can use. */
	function noEmptyAlign( $html, $block )
	{
		if ( 0 !== strpos( (string) ( $block['blockName'] ?? '' ), 'b-blocks/' ) || ! is_string( $html ) || ! preg_match( '/^\s*<[a-z][^>]*\sclass=["\'][^"\']*\balign(?![\w-])/i', $html ) ) {
			return $html;
		}

		$tags = new \WP_HTML_Tag_Processor( $html );
		if ( $tags->next_tag() ) {
			$tags->remove_class( 'align' );
		}

		return $tags->get_updated_html();
	}

	/** A block setting that holds an address (image, audio, video, 3D model, link) never prints a script address. */
	function safeAddresses( $block )
	{
		if ( 0 === strpos( (string) ( $block['blockName'] ?? '' ), 'b-blocks/' ) && ! empty( $block['attrs'] ) && is_array( $block['attrs'] ) ) {
			$block['attrs'] = Sanitize::addresses( $block['attrs'] );
		}

		return $block;
	}

	/**
	 * Authors of the contents rendering now (a stack: post content can render another post's content). null: a template
	 * part, a widget or other text that is not a post.
	 */
	private static $contentAuthors = [];

	/**
	 * Who wrote the content that renders now: a user ID, or null when it belongs to the site's design (a template, a
	 * template part, a widget).
	 */
	public static function contentAuthor()
	{
		if ( self::$contentAuthors ) {
			return end( self::$contentAuthors );
		}

		// A block theme renders its template before the page's <head>, and nothing else before that is outside a content.
		if ( ! empty( $GLOBALS['_wp_current_template_content'] ) && did_action( 'template_redirect' ) && ! did_action( 'wp_head' ) ) {
			return null;
		}

		$postId = get_the_ID();
		return $postId ? (int) get_post_field( 'post_author', $postId ) : 0;
	}

	/**
	 * Custom CSS (the addCSS field of the Button, Countdown and PDF Embed blocks, and Advanced → Custom CSS of every
	 * block with Advanced settings) goes onto the page as it is written. Like core's own HTML filter, only users who
	 * may post unfiltered HTML (administrators and editors) can add or change it. When anyone else saves the post, it
	 * keeps the CSS it has: changed CSS goes back to what was saved, new CSS is left out. Content saved before that
	 * rule is handled when it renders (customCSSRender).
	 */
	function customCSS( $data, $postarr )
	{
		if ( false === strpos( $data['post_content'], 'wp:b-blocks/' ) || current_user_can( 'unfiltered_html' ) ) {
			return $data;
		}

		$postId  = 'revision' === $data['post_type'] ? $data['post_parent'] : ( $postarr['ID'] ?? 0 );
		$post    = $postId ? get_post( $postId ) : null;
		$content = wp_unslash( $data['post_content'] );
		$saved   = [];
		$sent    = [];

		// By block and field. WordPress saves ">" as "&gt;" for these users, so CSS is compared in that form.
		$this->eachCustomCSS( $post ? $post->post_content : '', function( $css, $field ) use ( &$saved ) {
			if ( is_string( $css ) ) {
				$saved[ $field ][ wp_kses( $css, 'post' ) ] = $css;
			}
			return $css;
		} );
		$this->eachCustomCSS( $content, function( $css, $field ) use ( &$sent ) {
			if ( is_string( $css ) ) {
				$sent[ $field ][ wp_kses( $css, 'post' ) ] = $css;
			}
			return $css;
		} );

		$missing = [];
		foreach ( $saved as $field => $list ) {
			$missing[ $field ] = array_diff_key( $list, $sent[ $field ] ?? [] );
		}

		$changed = false;
		$content = $this->eachCustomCSS( $content, function( $css, $field ) use ( $saved, &$missing, &$changed ) {
			$keep = is_string( $css ) ? $saved[ $field ][ wp_kses( $css, 'post' ) ] ?? null : null;
			if ( null === $keep && ! empty( $missing[ $field ] ) ) {
				$keep = array_shift( $missing[ $field ] );
			}

			$changed = $changed || $keep !== $css;
			return $keep;
		} );

		if ( $changed ) {
			$data['post_content'] = wp_slash( $content );
		}

		return $data;
	}

	/**
	 * A Lottie Player file from another server: like Custom CSS, only users who may post unfiltered HTML can add one. When
	 * anyone else saves the post, such an address is emptied, unless the post had it and its author may use it. The block's
	 * render.php checks content that was saved before this rule.
	 */
	function lottieFiles( $data, $postarr )
	{
		if ( false === strpos( $data['post_content'], 'wp:b-blocks/lottie-player' ) || current_user_can( 'unfiltered_html' ) ) {
			return $data;
		}

		$postId = 'revision' === $data['post_type'] ? $data['post_parent'] : ( $postarr['ID'] ?? 0 );
		$post   = $postId ? get_post( $postId ) : null;
		$saved  = [];
		if ( $post && Sanitize::authorCanUnfilteredHtml( $post->post_author ) ) {
			traverse_and_serialize_blocks( parse_blocks( $post->post_content ), function( &$block ) use ( &$saved ) {
				if ( 'b-blocks/lottie-player' === $block['blockName'] ) {
					$saved[] = $block['attrs']['file'] ?? '';
				}
			} );
		}

		$changed = false;
		$content = traverse_and_serialize_blocks( parse_blocks( wp_unslash( $data['post_content'] ) ), function( &$block ) use ( $saved, &$changed ) {
			if ( 'b-blocks/lottie-player' === $block['blockName'] && ! empty( $block['attrs']['file'] ) && ! in_array( $block['attrs']['file'], $saved, true ) && '' === Sanitize::lottieFile( $block['attrs']['file'] ) ) {
				// Empty, not left out: without a value the block plays its demo file.
				$block['attrs']['file'] = '';
				$changed                = true;
			}
		} );

		if ( $changed ) {
			$data['post_content'] = wp_slash( $content );
		}

		return $data;
	}

	/** Runs $callback( $css, $field ) on each Custom CSS in the content and puts what it returns in its place (null: none). */
	private function eachCustomCSS( $content, $callback )
	{
		return traverse_and_serialize_blocks( parse_blocks( $content ), function( &$block ) use ( $callback ) {
			$name = (string) $block['blockName'];

			if ( 0 !== strpos( $name, 'b-blocks/' ) ) {
				return;
			}

			if ( ! empty( $block['attrs']['addCSS'] ) ) {
				$block['attrs']['addCSS'] = $callback( $block['attrs']['addCSS'], "$name addCSS" );
				if ( null === $block['attrs']['addCSS'] ) {
					unset( $block['attrs']['addCSS'] );
				}
			}

			if ( ! empty( $block['attrs']['advanced']['css'] ) ) {
				$block['attrs']['advanced']['css'] = $callback( $block['attrs']['advanced']['css'], "$name advanced" );
				if ( null === $block['attrs']['advanced']['css'] ) {
					unset( $block['attrs']['advanced']['css'] );
				}
			}
		} );
	}

	function contentStart( $content )
	{
		$postId                 = get_the_ID();
		// null: the_content run on text that is not a post (a widget, a theme option); its blocks are left alone.
		self::$contentAuthors[] = $postId ? (int) get_post_field( 'post_author', $postId ) : null;
		return $content;
	}

	function contentEnd( $content )
	{
		array_pop( self::$contentAuthors );
		return $content;
	}

	function templateStart( $content )
	{
		self::$contentAuthors[] = null;
		return $content;
	}

	/** A template part belongs to the site's design, a synced pattern to the person who made it. Both end with contentEnd(). */
	function partStart( $block )
	{
		if ( 'core/template-part' === ( $block['blockName'] ?? '' ) ) {
			self::$contentAuthors[] = null;
		} elseif ( 'core/block' === ( $block['blockName'] ?? '' ) ) {
			$author                 = (int) get_post_field( 'post_author', absint( $block['attrs']['ref'] ?? 0 ) );
			// A pattern without an author (made by a script) follows the content around it.
			self::$contentAuthors[] = $author ? $author : self::contentAuthor();
		}

		return $block;
	}

	/**
	 * Custom CSS in a post's content that was saved before customCSS() took it out: while that post's content renders,
	 * the CSS is left out of the block unless the post's author may post unfiltered HTML. The saved post is not
	 * changed, and blocks outside post content (template parts, widgets) are not touched.
	 */
	function customCSSRender( $block )
	{
		if ( ! self::$contentAuthors || 0 !== strpos( (string) ( $block['blockName'] ?? '' ), 'b-blocks/' ) || ( empty( $block['attrs']['addCSS'] ) && empty( $block['attrs']['advanced']['css'] ) ) ) {
			return $block;
		}

		$author = end( self::$contentAuthors );
		if ( null === $author || Sanitize::authorCanUnfilteredHtml( $author ) ) {
			return $block;
		}

		unset( $block['attrs']['addCSS'] );
		if ( isset( $block['attrs']['advanced'] ) && is_array( $block['attrs']['advanced'] ) ) {
			unset( $block['attrs']['advanced']['css'] );
		}
		return $block;
	}

	function registerBlocks()
	{
		$disabledBlocks = BlocksList::disabled();

		// A font chosen in a block's Typography settings loads from Google Fonts only after an administrator
		// turned on Settings → Privacy → Load Google Fonts. Then a script handle without a file prints
		// window.bBlocksGoogleFonts once, before the page scripts (each depends on it, below), and they pass it
		// to bpl-tools' setGoogleFonts(). While it is off nothing is printed and no page asks Google for a font.
		// Nor with Performance → Fonts → Disable Google Fonts entirely, or Host Google Fonts locally: then
		// BBlocksPerformance::add_block_fonts() adds this site's own copy.
		$googleFonts = 'google' === BBlocksPerformance::block_fonts();
		if ( $googleFonts ) {
			wp_register_script( 'b-blocks-google-fonts', false, [], B_BLOCKS_VERSION, true );
			wp_add_inline_script( 'b-blocks-google-fonts', 'window.bBlocksGoogleFonts = true;' );
		}

		// The same way for the class names of older versions: printed only on a site that may have CSS for them.
		$oldClasses = self::oldClassNames();
		if ( $oldClasses ) {
			wp_register_script( 'b-blocks-old-class-names', false, [], B_BLOCKS_VERSION, true );
			wp_add_inline_script( 'b-blocks-old-class-names', 'window.bBlocksOldClassNames = true;' );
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
				// Right-to-left pages: WordPress looks for "-rtl.min.css" unless the style is printed in the page. Ours is "view-rtl.css".
				foreach ( $registered->style_handles as $style_handle ) {
					$style = wp_styles()->query( $style_handle, 'registered' );
					if ( $style && 0 === strpos( $style_handle, 'b-blocks-' ) && 'replace' === ( $style->extra['rtl'] ?? '' ) ) {
						$style->extra['suffix'] = '';
					}
				}

				foreach ( $registered->view_script_handles as $view_handle ) {
					$view_script = wp_scripts()->query( $view_handle, 'registered' );
					if ( $view_script && in_array( 'wp-i18n', $view_script->deps, true ) ) {
						wp_set_script_translations( $view_handle, 'b-blocks', B_BLOCKS_DIR_PATH . 'languages' );
					}
					if ( $view_script && $googleFonts && ! in_array( 'b-blocks-google-fonts', $view_script->deps, true ) ) {
						$view_script->deps[] = 'b-blocks-google-fonts';
					}
					if ( $view_script && $oldClasses && ! in_array( 'b-blocks-old-class-names', $view_script->deps, true ) ) {
						$view_script->deps[] = 'b-blocks-old-class-names';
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
	 * Until 2.2.1 the blocks printed short class names (flipBox, alert, icon) next to their own (bBlocksFlipBoxesItem). A
	 * theme or another plugin can use the same ones, so a new site gets only our own. A site that already has our blocks
	 * keeps both: its custom CSS may use the old names. Found out once, when this version runs for the first time.
	 */
	public static function oldClassNames()
	{
		$old = get_option( 'bblocks_old_class_names' );
		if ( false === $old ) {
			global $wpdb;
			$old = $wpdb->get_var( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_content LIKE %s LIMIT 1", '%' . $wpdb->esc_like( '<!-- wp:b-blocks/' ) . '%' ) ) // phpcs:ignore WordPress.DB.DirectDatabaseQuery -- once per site.
				|| false !== strpos( (string) wp_json_encode( get_option( 'widget_block', [] ), JSON_UNESCAPED_SLASHES ), 'wp:b-blocks/' ) ? '1' : '0';
			update_option( 'bblocks_old_class_names', $old, true );
		}

		/** Return false to print only the bBlocks class names, true to add the old ones. */
		return (bool) apply_filters( 'b_blocks_old_class_names', '1' === $old );
	}

	/** An old class name for a render.php, with a space before it, or nothing on a new site. */
	public static function oldClass( $name )
	{
		return self::oldClassNames() ? " $name" : '';
	}

	/**
	 * Adds window.bBlocksFormText: to the page-script handle above on the page, and before the
	 * shared editor bundle in the editor.
	 */
	function printFormText()
	{
		$data = 'window.bBlocksFormText = ' . wp_json_encode( self::formText(), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS ) . ';';
		if ( doing_action( 'enqueue_block_editor_assets' ) ) {
			wp_add_inline_script( 'b-blocks-index-script', $data . ( self::oldClassNames() ? 'window.bBlocksOldClassNames = true;' : '' ), 'before' );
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
	 * The version of every block, and the demo files.
	 *
	 * The demo files of the Lottie Player, 3D Viewer and Service blocks ship in assets/ (nothing loads from another server).
	 * block.json can't hold this site's plugin URL, so it is set as their default here; the editor
	 * reads the same defaults from the server. A block that keeps the default stores no URL, so it
	 * follows the site when it moves.
	 */
	function demoFiles( $metadata )
	{
		$name = $metadata['name'] ?? '';

		// The ?ver= of a block's CSS. The block.json files name no version, and WordPress would then use its own: after a
		// plugin update browsers would keep the old CSS.
		if ( is_string( $name ) && 0 === strpos( $name, 'b-blocks/' ) && empty( $metadata['version'] ) ) {
			$metadata['version'] = B_BLOCKS_VERSION;
		}

		// The alignments WordPress knows: another value saved by hand would go into the page as a class name.
		if ( is_string( $name ) && 0 === strpos( $name, 'b-blocks/' ) && 'string' === ( $metadata['attributes']['align']['type'] ?? '' ) ) {
			$metadata['attributes']['align']['enum'] = [ '', 'left', 'center', 'right', 'wide', 'full' ];
		}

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
		// After the categories of WordPress and other plugins, not before them.
		return array_merge( $categories, [
			[
				'slug' => 'bBlocks',
				'title' => __('bBlocks', 'b-blocks'),
			]
		] );
	} // Register categories
}

new RegisterBlocks();
