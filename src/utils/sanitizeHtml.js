import DOMPurify from 'dompurify';

/**
 * Block attribute HTML made safe before it goes into the page (dangerouslySetInnerHTML, innerHTML) — in the editor
 * as well as on the front end. The server cleans attributes only for authors without unfiltered_html, and never in the
 * editor; this cleans for everyone, so a contributor's markup can never run in an administrator's editor.
 *
 * Kept: the formatting WordPress allows in posts (headings, links, lists, images, inline styles, classes, data-*),
 * WooCommerce <bdi> prices, and SVG icons. Removed: <script>, <style>, <iframe>, <object>, <embed>, forms, every on…
 * event attribute, javascript: / vbscript: / data:text/html links, and <use> references to other documents.
 */
const purifier = 'undefined' !== typeof window ? DOMPurify( window ) : null;

if ( purifier?.isSupported ) {
	purifier.addHook( 'uponSanitizeAttribute', ( node, data ) => {
		// SVG <use> may only point inside the same icon (#id): another file could bring its own scripts.
		if ( 'use' === node.nodeName.toLowerCase() && /^(xlink:)?href$/i.test( data.attrName ) && ! /^\s*#/.test( data.attrValue ) ) {
			data.keepAttr = false;
		}
	} );
}

// The HTML block also keeps its author's CSS, form fields and iframes; scripts never run there either.
const FORBID_TAGS = [ 'object', 'embed', 'frame', 'base', 'meta', 'link', 'template', 'noscript', 'math' ];

export const sanitizeHtml = ( html, { isHtmlBlock = false } = {} ) => {
	if ( 'string' !== typeof html || '' === html ) {
		return '';
	}
	// Plain text: nothing to clean (and DOMPurify would encode a lone "<" or "&").
	if ( ! /<[a-z!/?]/i.test( html ) ) {
		return html;
	}
	// No DOM to clean with (a server-side render): text only, never markup unchecked.
	if ( ! purifier?.isSupported ) {
		return html.replace( /<[^>]*>/g, '' );
	}

	return purifier.sanitize( html, {
		USE_PROFILES: { html: true, svg: true, svgFilters: true },
		ADD_TAGS: [ 'bdi', 'bdo', ...( isHtmlBlock ? [ 'iframe' ] : [] ) ],
		ADD_ATTR: [ 'target', ...( isHtmlBlock ? [ 'allow', 'allowfullscreen', 'frameborder', 'referrerpolicy', 'sandbox', 'scrolling' ] : [] ) ],
		FORBID_TAGS: isHtmlBlock ? FORBID_TAGS : [ ...FORBID_TAGS, 'style', 'form', 'input', 'textarea', 'select', 'iframe' ],
		// Keeps a <style> the markup starts with.
		FORCE_BODY: isHtmlBlock,
		ALLOW_DATA_ATTR: true,
		// The page scripts build a block from these: only a block's render.php prints them (includes/TypedMarkup.php).
		FORBID_ATTR: [ 'data-attributes', 'data-bblocks-advanced' ],
	} );
};

export default sanitizeHtml;
