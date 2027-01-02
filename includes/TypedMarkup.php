<?php
namespace BBlocks\Inc;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The page scripts build a block from the settings its render.php prints in data-attributes (and data-bblocks-advanced),
 * and the mouse cursor from the ones cursor.php prints in data-cursor.
 * WordPress keeps data-* on any element for every author, so a Contributor could type such an element by hand and have it
 * built like a real block, with settings no render.php has cleaned. When a page is shown, those attributes are taken out
 * of the HTML saved in the post, and of what WordPress adds to it from other places: synced patterns, menus, footnotes,
 * image captions, fields.
 * The saved post is not changed, and no bBlocks block saves them in its own HTML.
 */
class TypedMarkup
{
	const SETTINGS  = '/data-(?:attributes|bblocks-advanced|cursor)/i';
	// What else the page scripts read from the same element. A copy of a real block with one of these changed is typed markup.
	const VALUES    = [ 'id', 'data-auth', 'data-column-gap', 'data-columns', 'data-content', 'data-crumbs', 'data-extra', 'data-facebookkey', 'data-featured_image_url', 'data-first-products', 'data-info', 'data-lead', 'data-mapkey' ];
	const FIRST_TAG = '/^\s*(<[a-z](?:[^>"\']++|"[^"]*+"|\'[^\']*+\')*+>)/i';

	private $rendered = [];
	private $typed    = [];

	function __construct()
	{
		add_filter( 'render_block_data', [ $this, 'blockData' ], 10, 3 );
		add_filter( 'render_block', [ $this, 'remember' ], 10, 2 );
		add_filter( 'get_the_excerpt', [ $this, 'clean' ] );
		add_filter( 'wp_get_attachment_caption', [ $this, 'clean' ] );
		add_filter( 'do_shortcode_tag', [ $this, 'shortcode' ], 10, 4 );
	}

	/**
	 * Cleans each top-level block (with its inner blocks), before anything of it renders. WordPress 7 loads the blocks of a
	 * synced pattern while the pattern renders, as its inner blocks: those are new here too.
	 */
	function blockData( $block, $source = null, $parent = null )
	{
		if ( $parent && 'core/block' !== $parent->name ) {
			return $block;
		}

		$clean = $this->cleanBlock( $block );
		$name  = (string) ( $block['blockName'] ?? '' );
		// In a pattern, a WordPress block that shares settings with the blocks inside it has read them already: its HTML is
		// cleaned instead. Our own blocks clean their settings in render.php.
		if ( $parent && 0 !== strpos( $name, 'b-blocks/' ) && $clean['attrs'] !== ( $block['attrs'] ?? [] ) ) {
			$this->typed[ $name ] = true;
		}

		return $clean;
	}

	// The settings too: a text or HTML setting goes into the page as markup.
	private function cleanSettings( $value )
	{
		return is_array( $value ) ? array_map( [ $this, 'cleanSettings' ], $value ) : $this->clean( $value );
	}

	private function cleanBlock( $block )
	{
		foreach ( $block['innerContent'] ?? [] as $i => $html ) {
			$block['innerContent'][ $i ] = $this->clean( $html );
		}
		$block['innerHTML'] = $this->clean( $block['innerHTML'] ?? '' );
		$block['attrs']     = $this->cleanSettings( $block['attrs'] ?? [] );

		foreach ( $block['innerBlocks'] ?? [] as $i => $inner ) {
			$block['innerBlocks'][ $i ] = $this->cleanBlock( $inner );
		}

		return $block;
	}

	/**
	 * Settings our blocks printed on this page. Some themes and plugins run do_blocks() on content that is rendered
	 * already: a real block looks like typed markup then, and is known by its class and settings. Only the block's own
	 * element is read, the first tag it prints: whatever follows can hold text an author typed.
	 */
	function remember( $html, $block )
	{
		if ( $this->printsStoredText( $block ) ) {
			return $this->clean( $html );
		}

		if ( 0 !== strpos( (string) ( $block['blockName'] ?? '' ), 'b-blocks/' ) || ! is_string( $html ) || ! preg_match( self::FIRST_TAG, $html, $first ) ) {
			return $html;
		}

		$tags  = new \WP_HTML_Tag_Processor( $first[1] );
		$names = implode( '|', array_merge( [ 'data-attributes', 'data-bblocks-advanced' ], self::VALUES ) );
		if ( $tags->next_tag() && $this->blockClasses( $tags ) && preg_match_all( '/\s(' . $names . ')=(["\'])(.*?)\2/s', $first[1], $found, PREG_SET_ORDER ) ) {
			$values = [];
			foreach ( $found as $one ) {
				// Not get_attribute(): it decodes in PHP, which is slow for the long settings of every block on the page.
				// The first one counts when a name is there twice, as in the browser.
				$values[ $one[1] ] = $values[ $one[1] ] ?? html_entity_decode( $one[3], ENT_QUOTES | ENT_HTML5, 'UTF-8' );
			}
			foreach ( array_intersect_key( $values, [ 'data-attributes' => 1, 'data-bblocks-advanced' => 1 ] ) as $name => $value ) {
				$this->rendered[ $this->key( $tags, $name, $value, $values ) ] = true;
			}
		}

		return $html;
	}

	/** WordPress blocks that print HTML an author saved outside the post's own blocks: blockData() never sees that. */
	private function printsStoredText( $block )
	{
		$name = $block['blockName'] ?? '';

		// Footnotes are post meta, a menu is a post of its own, and a bound block prints a custom field.
		if ( in_array( $name, [ 'core/footnotes', 'core/navigation' ], true ) || isset( $this->typed[ $name ] ) || ! empty( $block['attrs']['metadata']['bindings'] ) ) {
			return true;
		}

		// Latest Posts printed the raw text of other posts until WordPress 7.1, which renders their blocks with this
		// function: blockData() runs for them then, and the long HTML needs no second look.
		return 'core/latest-posts' === $name && ! function_exists( '_wp_apply_block_content_filters' );
	}

	/**
	 * WordPress runs shortcodes after the blocks, and [caption caption="…"] can hold a whole element in its own settings.
	 * What a shortcode made of the text typed in it is cleaned; the real blocks between its two tags stay as they are.
	 * [gallery] prints the captions saved with the images.
	 */
	function shortcode( $html, $tag, $settings = [], $typed = [] )
	{
		if ( 'gallery' === $tag ) {
			return $this->clean( $html );
		}

		$inside = (string) ( $typed[5] ?? '' );
		if ( ! is_string( $html ) || ! preg_match( self::SETTINGS, html_entity_decode( stripcslashes( ( $typed[3] ?? '' ) . $inside ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ) ) {
			return $html;
		}

		$rendered = $this->rendered;
		$this->trust( $inside );
		$html           = $this->clean( $html );
		$this->rendered = $rendered;

		return $html;
	}

	// The elements in HTML that is cleaned already.
	private function trust( $html )
	{
		$tags = new \WP_HTML_Tag_Processor( $html );
		while ( $tags->next_tag() ) {
			$values = [];
			foreach ( self::VALUES as $name ) {
				$values[ $name ] = $tags->get_attribute( $name );
			}
			foreach ( [ 'data-attributes', 'data-bblocks-advanced' ] as $name ) {
				$value = $tags->get_attribute( $name );
				if ( null !== $value ) {
					$this->rendered[ $this->key( $tags, $name, $value, $values ) ] = true;
				}
			}
		}
	}

	// WordPress runs shortcodes inside an attribute too: class="[caption]wp-block-…[/caption]" is a block's class only on the
	// finished page. Nobody can tell here which class that will be, so typed settings next to one go.
	private function hasShortcode( $value )
	{
		global $shortcode_tags;

		return is_string( $value ) && false !== strpos( $value, '[' ) && preg_match_all( '@\[/?([^<>&/\[\]\x00-\x20=]++)@', $value, $found )
			&& array_intersect( $found[1], array_map( 'strval', array_keys( (array) $shortcode_tags ) ) );
	}

	function clean( $html )
	{
		if ( ! is_string( $html ) || ! preg_match( self::SETTINGS, $html ) ) {
			return $html;
		}

		$tags = new \WP_HTML_Tag_Processor( $html );
		while ( $tags->next_tag() ) {
			// data-bblocks-advanced works on any element, data-attributes on one with a bBlocks block class.
			$classes  = $this->blockClasses( $tags );
			$settings = $classes || $this->hasShortcode( $tags->get_attribute( 'class' ) ) ? $tags->get_attribute( 'data-attributes' ) : null;
			$advanced = $tags->get_attribute( 'data-bblocks-advanced' );

			// The cursor script reads one element, by its id. Themes use data-cursor on others.
			$id = $tags->get_attribute( 'id' );
			$cursor = $tags->get_attribute( 'data-cursor' );
			if ( is_string( $id ) && ( 0 === strcasecmp( 'bBlocksCursorData', $id ) || ( null !== $cursor && $this->hasShortcode( $id ) ) ) && \BBlocksCustomCursor::$printed !== $cursor ) {
				$tags->remove_attribute( 'data-cursor' );
				$tags->remove_attribute( 'id' );
			}

			if ( null === $settings && null === $advanced ) {
				continue;
			}

			$values = [];
			foreach ( self::VALUES as $name ) {
				$values[ $name ] = $tags->get_attribute( $name );
			}

			// Both are looked up before a class goes: the class is part of the key.
			$dropSettings = null !== $settings && ! isset( $this->rendered[ $this->key( $tags, 'data-attributes', $settings, $values ) ] );
			$dropAdvanced = null !== $advanced && ! isset( $this->rendered[ $this->key( $tags, 'data-bblocks-advanced', $advanced, $values ) ] );

			if ( $dropSettings ) {
				$tags->remove_attribute( 'data-attributes' );
				// Without its settings the page script must not find the element.
				foreach ( $classes as $class ) {
					$tags->remove_class( $class );
				}
			}
			if ( $dropAdvanced ) {
				$tags->remove_attribute( 'data-bblocks-advanced' );
			}
		}

		return $tags->get_updated_html();
	}

	private function blockClasses( $tags )
	{
		$classes = $tags->get_attribute( 'class' );

		return is_string( $classes ) ? array_values( preg_grep( '/^wp-block-b-blocks-/i', preg_split( '/\s+/', $classes ) ) ) : [];
	}

	private function key( $tags, $name, $value, $values )
	{
		$class = $tags->get_attribute( 'class' );
		$key   = implode( ' ', $this->blockClasses( $tags ) ) . ( $this->hasShortcode( $class ) ? "|$class" : '' ) . "|$name|$value";
		foreach ( self::VALUES as $other ) {
			$key .= "|$other=" . ( $values[ $other ] ?? '' );
		}

		return md5( $key );
	}
}

new TypedMarkup();
