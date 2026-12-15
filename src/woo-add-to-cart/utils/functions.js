import { sanitizeSVG } from '../../../../bpl-tools/utils/common';

export const BOX = 'b-blocks-woo-add-to-cart';

export const prefix = 'bBlocksWooAddToCart';

export const MAX_QUANTITY = 1000;

export const boxClasses = ( attributes, type, plan = '' ) => {
	const { alignment, fullWidth } = attributes?.layout || {};
	const { showQuantity } = attributes?.options || {};
	const align = [ 'left', 'center', 'right' ].includes( alignment ) ? alignment : 'left';

	const classes = [ BOX, `${ BOX }--align-${ align }` ];
	if ( [ 'pro', 'free' ].includes( plan ) ) classes.unshift( plan );
	if ( fullWidth ) classes.push( `${ BOX }--full` );

	if ( 'simple' === type ) {
		if ( showQuantity ) classes.push( `${ BOX }--has-qty` );
	} else if ( 'unavailable' === type ) {
		classes.push( `${ BOX }--unavailable` );
	} else {
		classes.push( `${ BOX }--native`, `${ BOX }--type-${ type }` );
		if ( ! showQuantity ) classes.push( `${ BOX }--no-qty` );
	}

	return classes.join( ' ' );
};

export const btnState = ( state ) => `${ BOX }-btn--${ state }`;

export const isSvg = ( markup ) => 'string' === typeof markup && /^\s*<svg[\s>]/i.test( markup );

// The button icon goes through bpl-tools' sanitizeSVG (scripts, on… handlers, javascript:/data: links and
// outside references removed), once per markup: the button re-renders often.
const cleaned = new Map();

export const cleanSvg = ( markup ) => {
	if ( ! isSvg( markup ) || 'undefined' === typeof window.DOMParser ) return '';
	if ( ! cleaned.has( markup ) ) cleaned.set( markup, sanitizeSVG( markup ) );
	return cleaned.get( markup );
};
