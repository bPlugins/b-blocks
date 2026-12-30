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

	/**
	 * Block content from the Template Library, cleaned before it reaches the editor: scripts, on… attributes,
	 * javascript: links, <link>, <object> and <embed> are taken out of the saved HTML and out of the block settings.
	 * Everything else stays as it is, so the blocks still match their saved HTML.
	 */
	public static function blocks( $content )
	{
		$parts = preg_split( '#(<!--\s+/?wp:.*?-->)#s', (string) $content, -1, PREG_SPLIT_DELIM_CAPTURE );
		if ( ! $parts ) {
			return '';
		}

		// HTML, block comment, HTML, block comment…
		foreach ( $parts as $i => $part ) {
			$parts[ $i ] = $i % 2 ? self::blockComment( $part ) : self::savedHtml( $part );
		}

		return implode( '', $parts );
	}

	private static function blockComment( $comment )
	{
		if ( ! preg_match( '#^(<!--\s+wp:(\S+)\s+)(\{.*\})(\s+/?-->)$#s', $comment, $match ) ) {
			return $comment;
		}

		// Decoded as objects: as arrays, an empty {} would come back as [].
		$attributes = json_decode( $match[3] );
		if ( ! is_object( $attributes ) ) {
			return $match[1] . trim( $match[4] );
		}

		$saved = serialize_block_attributes( $attributes );
		$html  = 'b-blocks/html' === $match[2] ? self::userHtml( $attributes->htmlCode ?? '', get_current_user_id() ) : '';
		$clean = self::attributes( $attributes );
		if ( isset( $clean->htmlCode ) && 'b-blocks/html' === $match[2] ) {
			$clean->htmlCode = $html;
		}
		$clean = serialize_block_attributes( $clean );

		return $saved === $clean ? $comment : $match[1] . $clean . $match[4];
	}

	private static function savedHtml( $html )
	{
		if ( false === strpos( $html, '<' ) ) {
			return $html;
		}

		$html = (string) preg_replace( '#<(script|object|applet)\b[^>]*>.*?(?:</\1\b[^>]*>|$)|<(?:embed|base|meta|link)\b[^>]*>#is', '', $html );
		$tags = new \WP_HTML_Tag_Processor( $html );
		while ( $tags->next_tag() ) {
			if ( in_array( $tags->get_tag(), [ 'SCRIPT', 'OBJECT', 'APPLET', 'EMBED', 'BASE', 'META', 'LINK' ], true ) ) {
				return '';
			}
			foreach ( (array) $tags->get_attribute_names_with_prefix( '' ) as $name ) {
				if ( 0 === strpos( $name, 'on' ) || 'srcdoc' === $name || ( in_array( $name, self::URL_ATTRIBUTES, true ) && ! self::isSafeUrl( $tags->get_attribute( $name ), $tags->get_tag(), $name ) ) ) {
					$tags->remove_attribute( $name );
				}
			}
		}

		return $tags->get_updated_html();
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

	/** Block settings with script addresses (javascript:, vbscript:, an HTML page as data:) emptied. Text settings stay as they are. */
	public static function addresses( $attributes )
	{
		array_walk_recursive( $attributes, static function ( &$value, $key ) {
			if ( is_string( $value ) && preg_match( '/(?:url|src|link|source|poster|image|img|photo|avatar|art|file|icon|upload|href)$/i', (string) $key )
				&& preg_match( '#^(?:javascript|vbscript|data:(?:text|application)/x?html)#i', (string) preg_replace( '/[\x00-\x20]+/', '', $value ) ) ) {
				$value = '';
			}
		} );

		return $attributes;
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

		// Without the scheme: a site that moved to https still has http addresses in old posts.
		$bare = static function ( $address ) {
			return (string) preg_replace( '#^(?:https?:)?//#i', '', $address );
		};
		$file = $bare( '/' === $url[0] && '//' !== substr( $url, 0, 2 ) ? home_url( $url ) : $url );
		if ( preg_match( '#(?:^|/|%2f)(?:\.|%2e){2}(?:/|%2f|$)#i', $file ) ) {
			return [ $url, false ];
		}

		foreach ( [ wp_get_upload_dir()['baseurl'], content_url() ] as $folder ) {
			if ( 0 === strpos( $file, trailingslashit( $bare( $folder ) ) ) ) {
				return [ $url, true ];
			}
		}

		return [ $url, $id && is_numeric( $id ) && $bare( (string) wp_get_attachment_url( (int) $id ) ) === $file ];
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
