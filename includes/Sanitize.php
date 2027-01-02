<?php

namespace BBlocks\Inc;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Sanitize
{

	private static $cache = [];

	public static function svg( $markup )
	{
		if ( ! is_string( $markup ) || '' === trim( $markup ) ) {
			return '';
		}

		$key = md5( $markup );
		if ( isset( self::$cache[ $key ] ) ) {
			return self::$cache[ $key ];
		}

		$sanitizer = self::sanitizer();
		if ( ! $sanitizer ) {
			return self::$cache[ $key ] = '';
		}

		try {
			$clean = $sanitizer->sanitize( $markup );
			if ( ! is_string( $clean ) || '' === trim( $clean ) ) {
				$clean = $sanitizer->sanitize( self::xmlAttributes( $markup ) );
			}
		} catch ( \Throwable $e ) {
			$clean = false;
		}

		if ( ! is_string( $clean ) || '' === trim( $clean ) || ! self::isSafe( $clean ) ) {
			return self::$cache[ $key ] = '';
		}

		return self::$cache[ $key ] = $clean;
	}

	// The sanitizer reads XML, where <svg data-icon width=24>, fine in HTML, is an error: every attribute gets a quoted value.
	private static function xmlAttributes( $markup )
	{
		$tags = new \WP_HTML_Tag_Processor( $markup );
		while ( $tags->next_tag() ) {
			foreach ( (array) $tags->get_attribute_names_with_prefix( '' ) as $name ) {
				// Names come in lower case: viewBox and the like keep their own spelling.
				if ( false !== strpos( $markup, $name ) ) {
					$value = $tags->get_attribute( $name );
					$tags->set_attribute( $name, true === $value ? '' : $value );
				}
			}
		}

		return $tags->get_updated_html();
	}

	public static function markup( $text, $extra = [] )
	{
		if ( ! is_string( $text ) || false === strpos( $text, '<' ) ) {
			return $text;
		}

		return self::html( $text, $extra );
	}

	const SVG = '#<svg\b[^>]*>.*?</svg\s*>#is';

	// An <svg> written inside <style> (a CSS data: image) is CSS text, not an icon.
	const SVG_OUTSIDE_STYLE = '#<style\b[^>]*>.*?</style\b[^>]*>(*SKIP)(*FAIL)|<svg\b[^>]*>.*?</svg\s*>#is';

	const DROP_WITH_CONTENT = [ 'SCRIPT', 'STYLE', 'IFRAME', 'FRAME', 'FRAMESET', 'OBJECT', 'EMBED', 'APPLET', 'TEMPLATE', 'NOSCRIPT', 'NOEMBED', 'NOFRAMES', 'XMP', 'TEXTAREA', 'SELECT', 'TITLE', 'MATH', 'SVG', 'BASE', 'META', 'LINK' ];

	const URL_ATTRIBUTES = [ 'href', 'src', 'cite', 'action', 'formaction', 'poster', 'background', 'longdesc', 'usemap', 'xlink:href' ];

	// What the HTML block may hold on top of post markup when its author may post unfiltered HTML: their own CSS, form
	// fields and iframes. Scripts and on… attributes are not here: they are taken out for every author, administrators too.
	const HTML_BLOCK_TAGS = [
		'style'    => [ 'media' => true ],
		'iframe'   => [ 'src' => true, 'width' => true, 'height' => true, 'name' => true, 'allow' => true, 'allowfullscreen' => true, 'frameborder' => true, 'loading' => true, 'referrerpolicy' => true, 'sandbox' => true, 'scrolling' => true ],
		'form'     => [ 'action' => true, 'method' => true, 'target' => true, 'name' => true, 'enctype' => true, 'autocomplete' => true, 'novalidate' => true ],
		'input'    => [ 'type' => true, 'name' => true, 'value' => true, 'placeholder' => true, 'checked' => true, 'disabled' => true, 'readonly' => true, 'required' => true, 'min' => true, 'max' => true, 'step' => true, 'minlength' => true, 'maxlength' => true, 'pattern' => true, 'size' => true, 'multiple' => true, 'accept' => true, 'autocomplete' => true, 'inputmode' => true, 'list' => true, 'tabindex' => true ],
		'textarea' => [ 'name' => true, 'rows' => true, 'cols' => true, 'placeholder' => true, 'disabled' => true, 'readonly' => true, 'required' => true, 'minlength' => true, 'maxlength' => true, 'tabindex' => true ],
		'select'   => [ 'name' => true, 'multiple' => true, 'size' => true, 'disabled' => true, 'required' => true, 'tabindex' => true ],
		'optgroup' => [ 'label' => true, 'disabled' => true ],
		'option'   => [ 'value' => true, 'label' => true, 'selected' => true, 'disabled' => true ],
		'datalist' => [],
	];

	public static function html( $html, $extra = [] )
	{
		// Only markup: "a < b" in plain text is not a tag.
		if ( ! is_string( $html ) || ! preg_match( '#<[a-z!/?]#i', $html ) ) {
			return $html;
		}

		$key = ( $extra ? 'block' : 'html' ) . md5( $html );
		if ( isset( self::$cache[ $key ] ) ) {
			return self::$cache[ $key ];
		}

		// Each icon is cleaned once, as it is taken out: what is left around it can't form a new <svg> that nobody checked.
		$icons = [];
		$token = 'bblockssvg' . wp_generate_password( 12, false ) . 'x';
		$html  = preg_replace_callback(
			isset( $extra['style'] ) ? self::SVG_OUTSIDE_STYLE : self::SVG,
			static function ( $matches ) use ( &$icons, $token ) {
				$icons[] = self::svg( $matches[0] );
				return $token . ( count( $icons ) - 1 ) . 'x';
			},
			$html
		);
		if ( ! is_string( $html ) ) {
			return self::$cache[ $key ] = '';
		}

		$allowed = array_merge( wp_kses_allowed_html( 'post' ), [ 'bdi' => [ 'dir' => true ], 'bdo' => [ 'dir' => true ] ] );
		foreach ( $extra as $tag => $attributes ) {
			// With the attributes every post tag has: id, class, style, aria-*, data-*…
			$allowed[ $tag ] = $attributes + ( $allowed[ $tag ] ?? [] ) + $allowed['div'];
		}
		$drop = array_diff( self::DROP_WITH_CONTENT, array_map( 'strtoupper', array_keys( $extra ) ) );

		$clean = self::domClean( $html, $allowed, $drop );
		if ( null === $clean ) {
			// Markup the HTML API can't follow. wp_kses() leaves the text of a script or style on the page, so these go first.
			$clean = wp_kses( (string) preg_replace( '#<(script|style)\b[^>]*>.*?(?:</\1\b[^>]*>|$)#is', '', $html ), $allowed );
		}

		// An icon goes back between tags only: inside an attribute its quotes would end the value and start new attributes.
		if ( $icons ) {
			$clean = preg_replace_callback(
				'#<[a-z/][^>]*>#i',
				static function ( $matches ) use ( $token ) {
					return preg_replace( "/{$token}\\d+x/", '', $matches[0] );
				},
				$clean
			);
		}
		foreach ( $icons as $i => $icon ) {
			$clean = str_replace( $token . $i . 'x', $icon, $clean );
		}

		return self::$cache[ $key ] = $clean;
	}

	private static function domClean( $html, $allowed, $drop )
	{
		if ( ! class_exists( '\WP_HTML_Processor' ) || ! method_exists( '\WP_HTML_Processor', 'next_token' ) ) {
			return null;
		}
		$tags = \WP_HTML_Processor::create_fragment( $html );
		if ( ! $tags ) {
			return null;
		}

		$void  = [ 'area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'source', 'track', 'wbr' ];
		$clean = '';
		while ( $tags->next_token() ) {

			if ( array_intersect( $tags->get_breadcrumbs(), $drop ) || in_array( (string) $tags->get_tag(), $drop, true ) ) {
				continue;
			}

			$type = $tags->get_token_type();
			if ( '#text' === $type ) {
				$clean .= htmlspecialchars( $tags->get_modifiable_text(), ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8' );
				continue;
			}

			if ( '#tag' !== $type || 'html' !== $tags->get_namespace() ) {
				continue;
			}

			$tag = strtolower( $tags->get_tag() );
			if ( ! isset( $allowed[ $tag ] ) ) {
				continue;
			}
			if ( $tags->is_tag_closer() ) {
				$clean .= in_array( $tag, $void, true ) ? '' : "</{$tag}>";
				continue;
			}

			$clean .= "<{$tag}";
			$seen   = [];
			foreach ( (array) $tags->get_attribute_names_with_prefix( '' ) as $name ) {
				$name = strtolower( $name );
				if ( isset( $seen[ $name ] ) ) {
					continue;
				}
				$seen[ $name ] = true;

				$known = ! empty( $allowed[ $tag ][ $name ] )
					|| ( 0 === strpos( $name, 'data-' ) && ! empty( $allowed[ $tag ]['data-*'] ) && preg_match( '/^data-[a-z0-9_.:-]+$/', $name ) );
				if ( ! $known ) {
					continue;
				}

				$value = $tags->get_attribute( $name );
				if ( true === $value ) {
					$clean .= " {$name}";
					continue;
				}
				$value = (string) $value;

				if ( in_array( $name, self::URL_ATTRIBUTES, true ) ) {
					if ( ! self::isSafeUrl( $value, strtoupper( $tag ), $name ) ) {
						continue;
					}
				} elseif ( 'style' === $name && in_array( 'STYLE', $drop, true ) ) {
					$value = safecss_filter_attr( $value );
					if ( '' === $value ) {
						continue;
					}
				}

				$clean .= " {$name}=\"" . htmlspecialchars( $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8' ) . '"';
			}
			$clean .= '>';

			// The HTML API gives these three as one piece, with their text and without a closing tag.
			if ( 'style' === $tag ) {
				$clean .= $tags->get_modifiable_text() . '</style>';
			} elseif ( 'textarea' === $tag ) {
				$clean .= htmlspecialchars( $tags->get_modifiable_text(), ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8' ) . '</textarea>';
			} elseif ( 'iframe' === $tag ) {
				$clean .= '</iframe>';
			}
		}

		return null === $tags->get_last_error() ? $clean : null;
	}

	/**
	 * The HTML block's markup. No script runs from it, whoever wrote it: <script>, on… attributes and javascript: links
	 * are taken out for every author. An author who may post unfiltered HTML also keeps HTML_BLOCK_TAGS.
	 */
	public static function userHtml( $html, $authorId = null )
	{
		if ( ! is_string( $html ) || '' === trim( $html ) ) {
			return '';
		}

		return self::markup( $html, self::authorCanUnfilteredHtml( $authorId ) ? self::HTML_BLOCK_TAGS : [] );
	}

	// A block comment as WordPress reads it (WP_Block_Parser): its JSON may hold a --> of its own.
	const BLOCK_COMMENT = '#(<!--\s+/?wp:(?:[a-z][a-z0-9_-]*/)?[a-z][a-z0-9_-]*\s+(?:{(?:(?:[^}]+|}+(?=})|(?!}\s+/?-->).)*+)?}\s+)?/?-->)#s';

	// The beginning of one, with every space a browser takes for a space.
	const COMMENT_START = '#<!--[\s\x0b\x{85}\x{a0}\x{1680}\x{2000}-\x{200a}\x{2028}\x{2029}\x{202f}\x{205f}\x{3000}\x{feff}]*/?wp:#u';

	// What the Template Library window does with the markup before it inserts the blocks (bpl-tools, TemplateLibrary).
	const LIBRARY_STEP = [
		'\\\\u003cbr\\\\u003e'      => '<br/>',
		'\\\\u003cstrong\\\\u003e'  => '<strong>',
		'\\\\u003c/strong\\\\u003e' => '</strong>',
		'\\\\u003cem\\\\u003e'      => '<em>',
		'\\\\u003c/em\\\\u003e'     => '</em>',
	];

	// Settings WordPress gives a block next to the ones it registers.
	const COMMON_SETTINGS = [ 'lock', 'metadata', 'className', 'anchor', 'ariaLabel', 'align', 'style', 'layout', 'fontSize', 'fontFamily', 'textColor', 'backgroundColor', 'gradient', 'borderColor', 'allowedBlocks', 'templateLock' ];

	// Blocks with an older version in their index.js ("deprecated"): the editor needs the settings of that version.
	const OLD_VERSIONS = [ 'b-blocks/skill-bar', 'b-blocks/advanced-tabs' ];

	/**
	 * Block content from the Template Library, checked before it reaches the editor: scripts, on… attributes, script
	 * addresses, <link>, <object> and <embed> are taken out of the saved HTML and out of the block settings, and so are
	 * settings a bBlocks block does not have. Everything else stays as it is, so the blocks still match their saved HTML.
	 *
	 * @return string The markup exactly as the editor inserts it. Empty when it holds something that cannot be checked.
	 */
	public static function blocks( $content )
	{
		$content = (string) $content;

		// Taking a part out can join the text around it into something new, so this goes on until nothing changes.
		for ( $round = 0; $round < 10; $round++ ) {
			$before = $content;
			$parts  = preg_split( self::BLOCK_COMMENT, str_replace( array_keys( self::LIBRARY_STEP ), array_values( self::LIBRARY_STEP ), $content ), -1, PREG_SPLIT_DELIM_CAPTURE );
			if ( ! $parts ) {
				return '';
			}

			// HTML, block comment, HTML, block comment…
			foreach ( $parts as $i => $part ) {
				// The library window turns \" into " too.
				$parts[ $i ] = $i % 2 ? self::blockComment( $part ) : self::savedHtml( str_replace( '\"', '"', $part ) );
				// WordPress versions do not agree on a comment that is almost a block's.
				if ( ! ( $i % 2 ) && 0 !== preg_match( self::COMMENT_START, $parts[ $i ] ) ) {
					return '';
				}
			}
			$content = implode( '', $parts );

			if ( $before === $content ) {
				return self::isChecked( parse_blocks( $content ) ) ? $content : '';
			}
		}

		return '';
	}

	/** Whether the blocks, as this WordPress reads them, hold nothing the checks take out: HTML around an inner block is one piece here. */
	private static function isChecked( $blocks )
	{
		foreach ( $blocks as $block ) {
			$settings = (array) ( $block['attrs'] ?? [] );
			if ( 'b-blocks/html' === $block['blockName'] ) {
				unset( $settings['htmlCode'] );
			}
			$html = (string) ( $block['innerHTML'] ?? '' );
			if ( self::templateSettings( $settings ) !== $settings || self::savedHtml( $html ) !== $html || ! self::isChecked( $block['innerBlocks'] ?? [] ) ) {
				return false;
			}
		}

		return true;
	}

	// The comment is written again the way WordPress writes it, without a --, < or > in its JSON: every version reads that alike.
	private static function blockComment( $comment )
	{
		if ( ! preg_match( '#^<!--\s+(/?)wp:(\S+)\s+(?:(\{.*\})\s+)?(/?)-->$#s', $comment, $match ) ) {
			return '';
		}
		list( , $closer, $name, $json, $void ) = $match;

		// Decoded as objects: as arrays, an empty {} would come back as []. Some templates have \" for every quote.
		$attributes = json_decode( $json );
		$attributes = is_object( $attributes ) ? $attributes : json_decode( str_replace( '\"', '"', $json ) );
		$json       = '';
		if ( is_object( $attributes ) && '' === $closer ) {
			$html  = 'b-blocks/html' === $name ? self::userHtml( $attributes->htmlCode ?? '', get_current_user_id() ) : '';
			$clean = self::templateSettings( self::knownSettings( $name, $attributes ) );
			if ( isset( $clean->htmlCode ) && 'b-blocks/html' === $name ) {
				$clean->htmlCode = $html;
			}
			$json = serialize_block_attributes( $clean ) . ' ';
		}

		return "<!-- {$closer}wp:{$name} {$json}{$void}-->";
	}

	// The editor leaves out a setting the block does not register, or one of another type.
	private static function knownSettings( $name, $attributes )
	{
		$type = 0 === strpos( $name, 'b-blocks/' ) && ! in_array( $name, self::OLD_VERSIONS, true ) ? \WP_Block_Type_Registry::get_instance()->get_registered( $name ) : null;
		if ( ! $type || ! is_array( $type->attributes ) ) {
			return $attributes;
		}

		foreach ( get_object_vars( $attributes ) as $key => $value ) {
			$schema = $type->attributes[ $key ] ?? null;
			$known  = null === $schema
				? in_array( $key, self::COMMON_SETTINGS, true )
				: empty( $schema['type'] ) || ! is_wp_error( rest_validate_value_from_schema( json_decode( (string) wp_json_encode( $value ), true ), [ 'type' => $schema['type'] ], $key ) );
			if ( ! $known ) {
				unset( $attributes->{$key} );
			}
		}

		return $attributes;
	}

	/** Settings from outside: text without unsafe markup, no address a script runs from, no color or size that ends its CSS rule. */
	private static function templateSettings( $value, $key = '' )
	{
		if ( is_array( $value ) || $value instanceof \stdClass ) {
			$clean = [];
			foreach ( (array) $value as $name => $item ) {
				// A list has no names of its own: its values are what the list is.
				if ( ! preg_match( '/[<>"\'&]/', (string) $name ) ) {
					$clean[ $name ] = self::templateSettings( $item, is_string( $name ) ? $name : $key );
				}
			}

			return is_array( $value ) ? $clean : (object) $clean;
		}

		if ( ! is_string( $value ) ) {
			return $value;
		}

		$value = self::markup( $value );
		if ( self::isScriptAddress( $value, $key ) || ( preg_match( '/(?:colou?r|gradient|width|height|radius)$/i', (string) $key ) && preg_match( '#[{}<>\\\\]|;(?!\s*$)|/\*|(?:expression|url)\s*\(#i', $value ) ) ) {
			return '';
		}

		return $value;
	}

	private static function savedHtml( $html )
	{
		if ( false === strpos( $html, '<' ) ) {
			return $html;
		}

		// <noscript> and CDATA: a browser does not end them where the HTML API does.
		$html = (string) preg_replace( '#<(script|object|applet|noscript)\b[^>]*>.*?(?:</\1\b[^>]*>|$)|<(?:embed|base|meta|link)\b[^>]*>|<!\[CDATA\[|\]\]>#is', '', $html );
		$tags = new \WP_HTML_Tag_Processor( $html );
		while ( $tags->next_tag() ) {
			$tag = $tags->get_tag();
			if ( in_array( $tag, [ 'SCRIPT', 'OBJECT', 'APPLET', 'NOSCRIPT', 'EMBED', 'BASE', 'META', 'LINK' ], true ) ) {
				return '';
			}
			// Text here, but tags in an <svg>.
			if ( in_array( $tag, [ 'STYLE', 'TITLE', 'TEXTAREA', 'IFRAME', 'XMP', 'NOEMBED', 'NOFRAMES' ], true ) && preg_match( '#<[a-z!/?]#i', $tags->get_modifiable_text() ) ) {
				return '';
			}
			foreach ( (array) $tags->get_attribute_names_with_prefix( '' ) as $name ) {
				if ( 0 === strpos( $name, 'on' ) || 'srcdoc' === $name || ( in_array( $name, self::URL_ATTRIBUTES, true ) && ! self::isSafeUrl( $tags->get_attribute( $name ), $tag, $name ) )
					// An SVG animation can set a link's address.
					|| ( in_array( $name, [ 'to', 'from', 'by', 'values' ], true ) && preg_match( '#(?:^|;)(?:javascript|vbscript|data):#i', (string) preg_replace( '/[\x00-\x20]+/', '', (string) $tags->get_attribute( $name ) ) ) ) ) {
					$tags->remove_attribute( $name );
				}
			}
		}

		// It ends inside a tag or a comment: what follows would become a part of that.
		return $tags->paused_at_incomplete_token() ? '' : $tags->get_updated_html();
	}

	// An allowed scheme, or an image written into <img src> as data.
	private static function isSafeUrl( $url, $tag, $name )
	{
		$url = trim( (string) $url );

		return ( 'IMG' === $tag && 'src' === $name && preg_match( '#^data:image/(png|jpe?g|gif|webp|avif);#i', $url ) ) || wp_kses_bad_protocol( $url, wp_allowed_protocols() ) === $url;
	}

	public static function authorCanUnfilteredHtml( $authorId = null )
	{
		if ( null === $authorId ) {
			$authorId = RegisterBlocks::contentAuthor();

			// A template, a template part or a widget: only people who manage the site's design edit those, and WordPress
			// cleaned what they saved when they may not post unfiltered HTML. The author of the page shown has no say.
			if ( null === $authorId ) {
				return true;
			}
		}

		$authorId = (int) $authorId;

		if ( $authorId <= 0 ) {
			return false;
		}

		return user_can( $authorId, 'unfiltered_html' );
	}

	/**
	 * Block data as JSON for an escaped attribute or tag: esc_attr() and esc_html() leave an entity the text already
	 * has (&quot;, &lt;) as it is, so the browser would turn it into a real quote or tag. Here such an entity keeps its
	 * own text: it can't end a JSON string or become markup.
	 *
	 * @param bool $isBlock The data is what the author typed in the block. False when it holds text from somewhere else
	 *                      (post titles, products, reviews by visitors): no shortcode runs from that.
	 */
	public static function json( $data, $flags = 0, $isBlock = true )
	{
		$json = wp_json_encode( $data, $flags );

		if ( ! is_string( $json ) ) {
			return '';
		}

		$json = (string) preg_replace( '/&(?=quot;|lt;|gt;|#0*(?:[12]?\d|3[01]|34|60|62|92);|#x0*(?:1?[0-9a-f]|22|3c|3e|5c);)/i', '\\\\u0026', $json );

		// Every text in the JSON, one at a time: a [ outside a text is a list.
		return (string) preg_replace_callback( '/"[^"\\\\]*+(?:\\\\.[^"\\\\]*+)*+"/s', static function ( $text ) use ( $flags, $isBlock ) {
			return false === strpos( $text[0], '[' ) ? $text[0] : self::shortcodes( $text[0], $flags, $isBlock );
		}, $json );
	}

	/**
	 * WordPress runs shortcodes on the finished page, inside the block settings too. One that prints HTML with quotes, such
	 * as [gallery], ended the JSON there and the block disappeared. So they run here, on the text itself: a short output
	 * ([year] gives 2026) replaces the shortcode as before, any other shortcode stays as it was typed. The [ goes to the
	 * page as \u005b, which WordPress does not see as a shortcode and the browser reads as [ again.
	 */
	private static function shortcodes( $json, $flags, $isBlock )
	{
		// Where WordPress runs them itself.
		if ( $isBlock && ( doing_filter( 'the_content' ) || doing_filter( 'widget_block_content' ) ) ) {
			$text  = json_decode( $json );
			$short = static function ( $output, $tag, $attr, $typed ) {
				return is_scalar( $output ) && ! preg_match( '/["\\\\\x00-\x1f]/', (string) $output ) ? self::markup( (string) $output ) : $typed[0];
			};
			add_filter( 'do_shortcode_tag', $short, PHP_INT_MAX, 4 );
			$done = is_string( $text ) ? do_shortcode( $text ) : $text;
			remove_filter( 'do_shortcode_tag', $short, PHP_INT_MAX );
			if ( $done !== $text ) {
				$json = (string) wp_json_encode( $done, $flags );
			}
		}

		return str_replace( '[', '\u005b', $json );
	}

	public static function attributes( $attributes, $text = [] )
	{
		if ( is_string( $attributes ) ) {
			return self::markup( $attributes );
		}

		if ( is_array( $attributes ) ) {
			foreach ( $attributes as $key => $value ) {
				$attributes[ $key ] = in_array( $key, $text, true ) && is_string( $value ) ? $value : self::attributes( $value, $text );
			}
		} elseif ( $attributes instanceof \stdClass ) {
			foreach ( get_object_vars( $attributes ) as $key => $value ) {
				$attributes->{$key} = self::attributes( $value, $text );
			}
		}

		return $attributes;
	}

	// A color function and what stands in its brackets, other color functions too. No url(), no quotes, no CSS comment.
	const COLOR_FUNCTION = '((?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|var|calc)\s*\((?:[a-z0-9_#.,%\s\/+-]|(?1))*\))';
	const COLOR          = '/^(?:#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|[a-z]{1,30}|' . self::COLOR_FUNCTION . ')$/iD';
	const GRADIENT       = '/^(?:repeating-)?(?:linear|radial|conic)-gradient\((?:[a-z0-9_#.,%\s\/+-]|' . self::COLOR_FUNCTION . ')*\)$/iD';

	/** A color as the color picker saves it: #hex, a name, rgb(), oklch(), color-mix(), light-dark(), var()... Anything else is empty. */
	public static function color( $color )
	{
		$color = is_scalar( $color ) ? trim( (string) $color ) : '';

		return preg_match( self::COLOR, $color ) ? $color : '';
	}

	/** A linear, radial or conic gradient of such colors. Anything else is empty. */
	public static function gradient( $gradient )
	{
		$gradient = is_scalar( $gradient ) ? trim( (string) $gradient ) : '';

		return preg_match( self::GRADIENT, $gradient ) ? $gradient : '';
	}

	/** Block settings with script addresses (javascript:, vbscript:, an HTML page as data:) emptied. Text settings stay as they are. */
	public static function addresses( $attributes )
	{
		array_walk_recursive( $attributes, static function ( &$value, $key ) {
			if ( self::isScriptAddress( $value, $key ) ) {
				$value = '';
			}
		} );

		return $attributes;
	}

	private static function isScriptAddress( $value, $key )
	{
		// Decoded: the settings go to the page script in an HTML attribute, where the browser turns &#58; into a colon.
		return is_string( $value ) && preg_match( '/(?:url|src|link|source|poster|image|img|photo|avatar|art|file|icon|upload|href)$/i', (string) $key )
			&& preg_match( '#^(?:javascript|vbscript|data:(?:text|application)/x?html)#i', (string) preg_replace( '/[\x00-\x20]+/', '', html_entity_decode( $value, ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ) );
	}

	/**
	 * An uploaded SVG from a block setting. The page script writes that file into the page (src/utils/SafeSVG.js), so it
	 * must be an .svg file of this site: in the uploads or another content folder, or the Media Library file with that ID
	 * (its address can be on a CDN). Another web address is only shown as an image. Anything else is dropped.
	 *
	 * @return array{0: string, 1: bool} The address, and whether it is a file of this site.
	 */
	public static function svgFile( $url, $id = 0 )
	{
		$url = is_string( $url ) ? trim( $url ) : '';
		if ( false !== strpos( $url, '<' ) ) {
			// The code itself: SVG Draw saves that.
			return [ self::markup( $url ), false ];
		}

		$url = esc_url_raw( $url, [ 'http', 'https' ] );
		if ( '' === $url || ! preg_match( '/\.svg$/i', (string) wp_parse_url( $url, PHP_URL_PATH ) ) ) {
			return [ $url, false ];
		}

		return [ $url, self::isSiteFile( $url, $id ) ];
	}

	/**
	 * The file of a Lottie Player for people who may not post unfiltered HTML: a file of this site, or one on a host that
	 * the site's owner allows with the bblocks_lottie_hosts filter (a list such as [ 'lottie.host' ]).
	 *
	 * @return string The address, empty when it is not allowed.
	 */
	public static function lottieFile( $url )
	{
		$url = is_string( $url ) ? esc_url_raw( trim( $url ), [ 'http', 'https' ] ) : '';
		if ( '' === $url ) {
			return '';
		}

		$host = strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );
		if ( '' !== $host && in_array( $host, (array) apply_filters( 'bblocks_lottie_hosts', [] ), true ) ) {
			return $url;
		}

		return self::isSiteFile( $url ) || self::isSiteFile( $url, attachment_url_to_postid( $url ) ) ? $url : '';
	}

	/** Whether a cleaned address is in the uploads or another content folder, or is the Media Library file with that ID. */
	private static function isSiteFile( $url, $id = 0 )
	{
		// Without the scheme: a site that moved to https still has http addresses in old posts.
		$bare = static function ( $address ) {
			return (string) preg_replace( '#^(?:https?:)?//#i', '', $address );
		};
		$file = $bare( '/' === $url[0] && '//' !== substr( $url, 0, 2 ) ? home_url( $url ) : $url );
		if ( preg_match( '#(?:^|/|%2f)(?:\.|%2e){2}(?:/|%2f|$)#i', $file ) ) {
			return false;
		}

		foreach ( [ wp_get_upload_dir()['baseurl'], content_url(), B_BLOCKS_ASSETS ] as $folder ) {
			if ( 0 === strpos( $file, trailingslashit( $bare( $folder ) ) ) ) {
				return true;
			}
		}

		return $id && is_numeric( $id ) && $bare( (string) wp_get_attachment_url( (int) $id ) ) === $file;
	}

	public static function sanitizer()
	{
		static $sanitizer = null;
		static $resolved  = false;

		if ( $resolved ) {
			return $sanitizer;
		}

		$resolved = true;

		if ( ! class_exists( '\enshrined\svgSanitize\Sanitizer' ) ) {
			$autoload = B_BLOCKS_DIR_PATH . 'vendor/autoload.php';

			if ( file_exists( $autoload ) ) {
				require_once $autoload;
			}
		}

		if ( ! class_exists( '\enshrined\svgSanitize\Sanitizer' ) ) {
			return $sanitizer;
		}

		$instance = new \enshrined\svgSanitize\Sanitizer();
		$instance->removeRemoteReferences( true );
		$instance->removeXMLTag( true );
		$instance->useThreshold( 1000 );
		$instance->setUseNestingLimit( 5 );

		$filtered = apply_filters( 'b_blocks_svg_sanitizer', $instance );

		$sanitizer = $filtered instanceof \enshrined\svgSanitize\Sanitizer ? $filtered : $instance;

		return $sanitizer;
	}

	public static function isSafe( $clean )
	{
		$forbidden = [ 'script', 'foreignobject', 'handler', 'iframe', 'embed', 'object', 'base', 'meta' ];

		$previous = libxml_use_internal_errors( true );
		$dom      = new \DOMDocument();
		$loaded   = $dom->loadXML( $clean, LIBXML_NONET );
		libxml_clear_errors();
		libxml_use_internal_errors( $previous );

		if ( ! $loaded || ! $dom->documentElement ) {
			return false;
		}
		if ( 'svg' !== strtolower( $dom->documentElement->localName ) ) {
			return false;
		}

		foreach ( ( new \DOMXPath( $dom ) )->query( '//*' ) as $element ) {
			if ( in_array( strtolower( $element->localName ), $forbidden, true ) ) {
				return false;
			}

			if ( 'style' === strtolower( $element->localName ) ) {
				$css = preg_replace( '/[\s\x00-\x1f]+/', '', strtolower( (string) $element->textContent ) );

				foreach ( [ 'javascript:', 'vbscript:', 'expression(', '@import' ] as $needle ) {
					if ( false !== strpos( $css, $needle ) ) {
						return false;
					}
				}
			}

			if ( ! $element->hasAttributes() ) {
				continue;
			}

			foreach ( $element->attributes as $attribute ) {
				if ( 0 === stripos( $attribute->nodeName, 'on' ) || 0 === stripos( (string) $attribute->localName, 'on' ) ) {
					return false;
				}

				$value = strtolower( html_entity_decode( $attribute->nodeValue, ENT_QUOTES, 'UTF-8' ) );
				$value = preg_replace( '/[\s\x00-\x1f]+/', '', $value );

				foreach ( [ 'javascript:', 'vbscript:', 'data:text/html' ] as $needle ) {
					if ( false !== strpos( $value, $needle ) ) {
						return false;
					}
				}
			}
		}

		return true;
	}
}
