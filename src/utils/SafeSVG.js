import SVG from 'react-inlinesvg';

import { sanitizeSvgFile } from './sanitizeHtml';

/**
 * An uploaded SVG, written into the page so that CSS can set its colours. Its address is a block setting, which a
 * Contributor can set to any text, so:
 * - only an .svg file of this site is loaded and written into the page, and its code is cleaned first
 * - another web address is shown as a normal image, where an SVG cannot run anything
 * - any other text (data:, javascript:…) shows nothing.
 *
 * @param {string}  src      The address, or the SVG code itself (SVG Draw saves the code).
 * @param {boolean} isOwn    What the block's render.php found (Sanitize::svgFile()). Not set in the editor and on pages
 *                           an older version made: there the file must be on the same host as the page.
 * @param {string}  fallback The plugin's own SVG, for an empty address.
 */
const SafeSVG = ( { src, isOwn, fallback, ...props } ) => {
	const file = 'string' === typeof src ? src.trim() : '';

	if ( file && ! file.includes( '<svg' ) ) {
		let url = {};
		try {
			url = new URL( file, window.location.href );
		} catch {
			return null;
		}

		if ( ! /^https?:$/.test( url.protocol ) ) return null;

		if ( ! ( isOwn ?? url.host === window.location.host ) || ! /\.svg$/i.test( url.pathname ) ) {
			return <img src={ file } alt='' />;
		}
	}

	return <SVG { ...props } src={ file || fallback } preProcessor={ sanitizeSvgFile } />;
};

export default SafeSVG;
