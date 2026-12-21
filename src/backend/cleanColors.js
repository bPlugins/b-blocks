import { useMemo } from 'react';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';

import { LOADS_RESOURCE } from '../utils/functions';

/**
 * Colour values that would load something (url(), src(), image-set()…) never reach the editor.
 *
 * A Contributor can save any string as a colour. The editor canvas and the inspector paint colours as they
 * are: SVG fill/stroke, `background` styles, and the swatches of ColorIndicator and BorderBoxControl, so such
 * a value made the browser of whoever opened the post request the URL. This filter gives every bBlocks
 * block's edit component a copy of its attributes in which those strings are '' (the colour is then unset).
 * Saved attributes are not rewritten; a colour the editor picks is never affected, as no colour format
 * loads anything. The front end cleans the same values where it prints them (sanitizeColor in
 * utils/functions.js, sanitizeCSSValue).
 */

// A string under one of these keys, or directly inside an object under one, is used as a colour.
const COLOR_KEY = /colou?r|bg|background|gradient|fill|stroke|shadow|palette/i;
// Keys that hold markup, CSS or a link, where url() is legitimate (an SVG icon, a data: image URL).
const NOT_COLOR_KEY = /url|src|svg|html|css|link/i;

// Comments and control characters are dropped first (u/**/rl( is url(); a CSS escape (\75 rl() can hide one too.
// eslint-disable-next-line no-control-regex
const loadsResource = (value) => value.includes('\\') || LOADS_RESOURCE.test(value.replace(/\/\*|\*\/|[\u0000-\u001F\u007F]/g, ''));

// Returns the same object when nothing changes, so the edit component sees no new attributes.
const clean = (value, key = '', parentKey = '') => {
	if ('string' === typeof value) {
		const isColor = !NOT_COLOR_KEY.test(key) && (COLOR_KEY.test(key) || COLOR_KEY.test(parentKey));

		return isColor && loadsResource(value) ? '' : value;
	}

	if (Array.isArray(value)) {
		let out = value;
		value.forEach((item, index) => {
			const next = clean(item, key, parentKey);
			if (next !== item) {
				if (out === value) out = [...value];
				out[index] = next;
			}
		});
		return out;
	}

	if (value && 'object' === typeof value) {
		let out = value;
		Object.keys(value).forEach((k) => {
			const next = clean(value[k], k, key);
			if (next !== value[k]) {
				if (out === value) out = { ...value };
				out[k] = next;
			}
		});
		return out;
	}

	return value;
};

const withCleanColors = createHigherOrderComponent((BlockEdit) => (props) => {
	const { name, attributes } = props;
	const cleaned = useMemo(() => (name?.startsWith('b-blocks/') ? clean(attributes) : attributes), [name, attributes]);

	return cleaned === attributes ? <BlockEdit {...props} /> : <BlockEdit {...props} attributes={cleaned} />;
}, 'withCleanColors');

addFilter('editor.BlockEdit', 'b-blocks/clean-colors', withCleanColors);
