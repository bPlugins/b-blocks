export const isBlockEnabled = (name) => {
	const disabledBlocks = typeof bBlocksDisabledBlocks !== 'undefined' ? (bBlocksDisabledBlocks || []) : [];
	return !disabledBlocks.includes(name);
}

// CSS functions and at-rules that make the browser fetch something.
export const LOADS_RESOURCE = /(?:url|src|image|image-set|cross-fade|element|expression|paint)\s*\(|@import|javascript:/i;

const SAFE_COLOR = /^(?:#[0-9a-f]{3,8}|[a-z]+|(?:var|rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark|(?:repeating-)?(?:linear|radial|conic)-gradient)\([\w\s#%.,()/+-]*\))$/i;

/**
 * Returns a value that is only a colour, for places that take a colour as it is: SVG fill/stroke, a
 * `background` attribute or style, a colour swatch. Allowed: hex, a keyword (red, transparent,
 * currentColor…), and rgb[a]/hsl[a]/hwb/lab/lch/oklab/oklch/color/color-mix/light-dark/var() or a linear, radial or
 * conic gradient made of those. Anything else, a value that would load a resource (url(), src(),
 * image-set()…) included, gives `fallback`.
 */
export const sanitizeColor = (value, fallback = '') => {
	if ('string' !== typeof value) {
		return fallback;
	}

	const clean = value
		// eslint-disable-next-line no-control-regex
		.replace(/[\u0000-\u001F\u007F]+/g, ' ')
		.replace(/\/\*|\*\//g, '')
		.replace(/[{}<>;\\]/g, '')
		.trim();

	return clean && !LOADS_RESOURCE.test(clean) && SAFE_COLOR.test(clean) ? clean : fallback;
}
