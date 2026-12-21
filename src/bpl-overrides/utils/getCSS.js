// Override of bpl-tools v3.1.2 utils/getCSS.js. Why: a saved overlay z-index of 0 must stay 0 (v3.1.1 and earlier
// printed 0; v3.1.2 cssNumber() treats 0 as empty and prints -1, which moves the overlay behind the content).
// Also: hasOwnProperty through Object.prototype (ESLint checks src/). Imports point back at bpl-tools.
import blob from '../../../../bpl-tools/Components/Mask/assets/shapes/blob.svg';
import circle from '../../../../bpl-tools/Components/Mask/assets/shapes/circle.svg';
import flower from '../../../../bpl-tools/Components/Mask/assets/shapes/flower.svg';
import hexagon from '../../../../bpl-tools/Components/Mask/assets/shapes/hexagon.svg';
import sketch from '../../../../bpl-tools/Components/Mask/assets/shapes/sketch.svg';
import triangle from '../../../../bpl-tools/Components/Mask/assets/shapes/triangle.svg';

import { isExist, sanitizeCSSValue, sanitizeURL } from '../../../../bpl-tools/utils/common';

const safeCSSUrl = (url) => {
	const sanitized = sanitizeURL(url);
	if (!sanitized) {
		return 'none';
	}
	const cleanUrl = sanitized.replace(/['"()]/g, '');
	return `url('${cleanUrl}')`;
};
import { gradient as defaultGradient, mobileBreakpoint, primaryColor300, tabBreakpoint } from '../../../../bpl-tools/utils/data';
import { isGoogleFontsOn } from '../../../../bpl-tools/utils/googleFonts';

// Nothing is printed when the value is empty or the cleaning leaves nothing of it.
export const isValidCSS = (p, v) => {
	const value = isExist(v) ? sanitizeCSSValue(v) : '';

	return '' !== value ? `${p}: ${value};` : '';
};

export const getBackgroundCSS = (bg, isSolid = true, isGradient = true, isImage = true) => {
	const { type = 'solid', color = '', gradient = defaultGradient, image = {}, position = 'center center', attachment = '', repeat = 'no-repeat', size = '', overlayColor = '' } = bg || {};

	const styles = ('gradient' === type && isGradient) ? isValidCSS('background', gradient) :
		('image' === type && isImage) ?
			`background: ${safeCSSUrl(image?.url)};
				${isValidCSS('background-color', overlayColor)}
				${isValidCSS('background-position', position)}
				${isValidCSS('background-size', size)}
				${isValidCSS('background-repeat', repeat)}
				${isValidCSS('background-attachment', attachment)}
				${isValidCSS('background-repeat', repeat)}
				background-blend-mode: overlay;` :
			isSolid && isValidCSS('background', color);

	return styles;
}

export const getBorderCSS = (border) => {
	const { width = '', style = 'solid', color = '', side = 'all', radius = '' } = border || {};

	const borderSideCheck = s => {
		const bSide = side?.toLowerCase();
		return bSide?.includes('all') || bSide?.includes(s);
	}
	const borderCSS = `${sanitizeCSSValue(width)} ${sanitizeCSSValue(style)} ${sanitizeCSSValue(color)}`;

	const styles = `
		${!width || parseInt(width) === 0 ? '' : ['top', 'right', 'bottom', 'left'].map(side => borderSideCheck(side) ? `border-${side}: ${borderCSS};` : '').join('')}
		${isValidCSS('border-radius', radius)}
	`;

	return styles;
}

export const getBorderBoxCSS = (border) => {
	if (!border) return '';

	// Each part is cleaned on its own, so a bad part drops only itself
	const generateBorderCSS = (borderObj) => {
		const { color = '#000000', style = 'solid', width = '0px' } = 'object' === typeof borderObj && borderObj ? borderObj : {};
		return [width, style, color].map(sanitizeCSSValue).filter(Boolean).join(' ');
	}

	if ('object' === typeof border && !Array.isArray(border)) {
		if (Object.prototype.hasOwnProperty.call(border, 'top') || Object.prototype.hasOwnProperty.call(border, 'right') || Object.prototype.hasOwnProperty.call(border, 'bottom') || Object.prototype.hasOwnProperty.call(border, 'left')) {
			const sides = ['top', 'right', 'bottom', 'left'];
			return sides.map(side =>
				border[side] ? isValidCSS(`border-${side}`, generateBorderCSS(border[side])) : ''
			).join(' ').trim();
		} else {
			return isValidCSS('border', generateBorderCSS(border));
		}
	}

	return '';
}

export const getColorsCSS = (colors) => {
	const { color = '', bgType = 'solid', bg = '', gradient = defaultGradient } = colors || {};

	const styles = `
		${isValidCSS('color', color)}
		${gradient || bg ? isValidCSS('background', 'gradient' === bgType ? gradient : bg) : ''}
	`;

	return styles;
}

export const getIconCSS = (icon, isSize = true, isColor = true) => {
	const { fontSize = 16, colorType = 'solid', color = 'inherit', gradient = defaultGradient } = icon || {};

	const colorCSS = 'gradient' === colorType ?
		`color: transparent; background-image: ${gradient}; -webkit-background-clip: text; background-clip: text;` : isValidCSS('color', color);

	const styles = `
		${!fontSize || !isSize ? '' : isValidCSS('font-size', fontSize ? `${fontSize}px` : '')}
		${isColor ? colorCSS : ''}
	`;

	return styles;
}

// A number from a saved value, or the fallback when it is empty or not a number.
const cssNumber = (value, fallback) => {
	const number = Number(value);

	return (isExist(value) && Number.isFinite(number)) ? number : fallback;
}

// A saved keyword only when it is one of the allowed values, otherwise the fallback.
const oneOf = (value, allowed, fallback = '') => allowed.includes(value) ? value : fallback;

// One shadow (box or text) with every part cleaned, so a saved value can't leave the declaration.
const shadowValue = (shadow, type, defColor) => {
	const { hOffset = '0px', vOffset = '0px', blur = '0px', spreed = '0px', color = defColor, isInset = false } = shadow || {};

	const offsetBlur = `${sanitizeCSSValue(hOffset)} ${sanitizeCSSValue(vOffset)} ${sanitizeCSSValue(blur)}`;

	return 'text' === type ?
		`${offsetBlur} ${sanitizeCSSValue(color)}` :
		`${offsetBlur} ${sanitizeCSSValue(spreed)} ${sanitizeCSSValue(color)} ${isInset ? 'inset' : ''}`;
}

export const getMultiShadowCSS = (value, type = 'box') => {
	if (!Array.isArray(value)) {
		return '';
	}

	return value.map(item => shadowValue(item, type, '#e7f0fe')).join(', ');
}

export const getSeparatorCSS = (separator) => {
	const { width = '50%', height = '2px', style = 'solid', color = primaryColor300 } = separator || {};

	const styles = `
		${isValidCSS('width', width)}
		${0 === parseInt(height) ? '' : `border-top: ${sanitizeCSSValue(height)} ${sanitizeCSSValue(style)} ${sanitizeCSSValue(color)};`}
	`;

	return styles;
}

export const getShadowCSS = (shadow, type = 'box') => shadowValue(shadow, type, '#7090b0') || 'none';

export const getSpaceCSS = (space) => {
	const { side = 2, vertical = '0px', horizontal = '0px', top = '0px', right = '0px', bottom = '0px', left = '0px' } = space || {};

	const styles = (2 === side ? [vertical, horizontal] : [top, right, bottom, left]).map(sanitizeCSSValue).join(' ');

	return styles;
}

export const getTypoCSS = (selector, typo, isFamily = true) => {
	const { fontFamily = 'Default', fontCategory = 'sans-serif', fontVariant = 400, fontWeight, isUploadFont = true, fontSize = { desktop: null, tablet: null, mobile: null }, fontStyle, textTransform, textDecoration, lineHeight, letterSpace } = typo || {};

	const isEmptyFamily = !isFamily || !fontFamily || 'Default' === fontFamily;
	const desktopFontSize = fontSize?.desktop || fontSize;
	const tabletFontSize = fontSize?.tablet || desktopFontSize;
	const mobileFontSize = fontSize?.mobile || tabletFontSize;

	const checkUnit = (size) => {
		const value = String(size);

		const units = ['px', 'em', 'rem', '%', 'vh', 'vw'];

		if (units.some(unit => value.endsWith(unit))) {
			return value;
		} else if (typeof size === 'number') {
			return `${value}px`;
		}

		return '';
	}

	const styles = `
		${isEmptyFamily ? '' : `font-family: '${sanitizeCSSValue(fontFamily).replace(/['"]/g, '')}', ${sanitizeCSSValue(fontCategory)};`}
		${isValidCSS('font-weight', fontWeight)}
		${isValidCSS('font-size', checkUnit(desktopFontSize))}
		${isValidCSS('font-style', fontStyle)}
		${isValidCSS('text-transform', textTransform)}
		${isValidCSS('text-decoration', textDecoration)}
		${isValidCSS('line-height', lineHeight)}
		${isValidCSS('letter-spacing', letterSpace)}
	`;

	// Google font link
	const linkQuery = !fontVariant || 400 === fontVariant ? '' : '400i' === fontVariant ? ':ital@1' : fontVariant?.includes('00i') ? `: ital, wght@1, ${fontVariant?.replace('00i', '00')} ` : `: wght@${fontVariant} `;

	const link = isEmptyFamily ? '' : `https://fonts.googleapis.com/css2?family=${fontFamily?.split(' ').join('+')}${linkQuery.replace(/ /g, '')}&display=swap`;

	return {
		// The link sits in an unquoted url(), so it must not contain quotes, parentheses, backslashes or whitespace
		// Only once the plugin has turned Google Fonts on (setGoogleFonts in utils/googleFonts.js): off by default
		googleFontLink: !isGoogleFontsOn() || !isUploadFont || isEmptyFamily ? '' : `@import url(${sanitizeCSSValue(link).replace(/[()'"\\\s]/g, '')});`,
		styles: `${selector}{
			${styles}
		}
		${tabBreakpoint} {
			${selector}{
				${isValidCSS('font-size', checkUnit(tabletFontSize))}
			}
		}
		${mobileBreakpoint} {
			${selector}{
				${isValidCSS('font-size', checkUnit(mobileFontSize))}
			}
		}`.replace(/\s+/g, ' ').trim()
	}
}

export const getBoxCSS = (val) => {
	if (!val) return '';

	if (typeof val === 'string') return val;

	if (typeof val === 'object' && !Array.isArray(val)) {
		const order = ['top', 'right', 'bottom', 'left'];

		const values = order.map(side => val[side] || '');

		const allEmpty = values.every(value => !value);

		return allEmpty ? '' : order.map(side => val[side] || '0').join(' ');
	}

	return '';
}

// Murad Wahid
export const getGradientCSS = (gradient) => {
	const { type = 'linear', radialType = 'ellipse', colors = [], centerPositions = { x: 0, y: 0 }, angel = 0 } = gradient || {};
	if (isExist(gradient)) {
		const gradientColors = colors?.map(({ color, position }) => `${color} ${position}%`);
		const liner = `linear-gradient(${angel}deg, ${gradientColors})`;
		const radial = `radial-gradient(${radialType} at ${centerPositions?.x}% ${centerPositions?.y}%,${gradientColors})`;

		return isValidCSS('background', type === 'radial' ? radial : liner);
	}
	return '';
}

const getImagePosition = (img) => {
	const { position = 'center center', xPosition = 0, yPosition = 0, attachment = '', repeat = 'no-repeat', size = 'cover', customSize = '0px' } = img || {};

	const cd = v => 'initial' !== v || isExist(v);

	return `
		${cd(position) ? `background-position: ${'custom' === position ? `${xPosition} ${yPosition}` : position};` : ''}
		${attachment && cd(attachment) ? `background-attachment: ${attachment};` : ''}
		${cd(repeat) ? `background-repeat: ${repeat};` : ''}
		${cd(size) ? `background-size: ${'custom' === size ? `${customSize} auto` : size};` : ''}
	`;
}

const getImageCSS = (img = {}) => {
	if (img) {
		return {
			desktop: isExist(img.url) ? `background-image: ${safeCSSUrl(img.url)}; ${getImagePosition(img?.desktop)}` : '',
			tablet: isExist(img.url) ? getImagePosition(img?.tablet) : '',
			mobile: isExist(img.url) ? getImagePosition(img?.mobile) : '',
		}
	}
	return '';
}

const getVideoCSS = (video, selector) => {
	const { url, loop } = video || {};
	const parentEl = document.querySelector(selector);

	const el = parentEl?.querySelector('.bPlVideo');
	const videoEl = document.createElement('video');
	videoEl.muted = true;
	videoEl.autoplay = true;
	videoEl.classList.add('bPlVideo');

	if (!el) {
		if (parentEl && url) {
			const sanitizedUrl = sanitizeURL(url);
			if (sanitizedUrl) {
				const sourceEl = document.createElement('source');
				sourceEl.src = sanitizedUrl;
				videoEl.appendChild(sourceEl);
				parentEl.appendChild(videoEl);
			}
		}
	}
	videoEl.loop = loop;
	videoEl.play();

	return `${selector} .bPlVideo{
		left: 0;
		min-height: 100%;
		min-width: 100%;
		position: absolute;
		width: -webkit-fill-available;
		top: 0;
		z-index: 0;
	}`;
}

export const getAdvBGCSS = (background, selector, isHover = false) => {
	const { type = 'color', color, gradient, img, video } = background || {};

	const bgCSS =
		type === 'color'
			? isValidCSS('background', color)
			: type === 'gradient'
				? getGradientCSS(gradient)
				: type === 'image'
					? getImageCSS(img).desktop
					: '';

	const tablet = type === 'image' ? getImageCSS(img).tablet : '';
	const mobile = type === 'image' ? getImageCSS(img).mobile : '';

	const sl = isHover ? `${selector}:hover` : selector;

	return `
		${type === 'video' ? getVideoCSS(video, selector) : ''}

		${bgCSS ? `${sl}{
			${bgCSS}
		}` : ''}

		${tablet ? `${tabBreakpoint} {
			${sl}{
				${tablet}
			}
		}` : ''}

		${mobile ? `${mobileBreakpoint} {
			${sl}{
				${mobile}
			}
		}` : ''}
	`.replace(/\s+/g, ' ').trim()
}

export const getOverlayCSS = (overlay, selector, isHover = false) => {
	const { isEnabled, colors, opacity = 1, blend, filter = '', blur = 0, brightness = 100, contrast = 100, saturation = 100, hue = 0, position = { top: 0, right: 0, bottom: 0, left: 0 }, zIndex = -1 } = overlay || {};

	const filterName = oneOf(filter, ['filter', 'backdrop-filter']);
	const [b, c, s, bl, h] = [cssNumber(brightness, 100), cssNumber(contrast, 100), cssNumber(saturation, 100), cssNumber(blur, 0), cssNumber(hue, 0)];
	const filterCSSValue = `${100 !== b ? `brightness(${b}%)` : ''} ${100 !== c ? `contrast(${c}%)` : ''} ${100 !== s ? `saturate(${s}%)` : ''} ${0 !== bl ? `blur(${bl}px)` : ''} ${0 !== h ? `hue-rotate(${h}deg)` : ''}`;
	const filterCSS = filterName ? `${filterName}: ${filterCSSValue}; -webkit-${filterName}: ${filterCSSValue};` : '';

	const sl = isHover ? `${selector}:hover::after` : `${selector}::after`;
	const side = (value) => sanitizeCSSValue(isExist(value) ? value : 0) || 0;

	return isEnabled ? `
		${selector}{
			position:relative;
			z-index:1;
		}
		${selector}::after{
			content: '';
			position: absolute;
			top:${side(position?.top)};
			right:${side(position?.right)};
			bottom:${side(position?.bottom)};
			left:${side(position?.left)};
			z-index:${(0 === zIndex || '0' === zIndex) ? 0 : cssNumber(zIndex, -1)};
		}
		${getAdvBGCSS(colors, sl, false)}
		${sl}{
			${isValidCSS('opacity', opacity)}
			${isValidCSS('mix-blend-mode', blend)}
			${filterCSS}
		}
	`.replace(/\s+/g, ' ').trim() : ''
}

export const getTransformCSS = (transform, selector, isHover = false) => {
	const generateTransformCSS = (value, device = 'desktop') => {
		if (!isExist(value)) return '';
		const { skew, scale, rotate, offset, flipX, flipY } = value;
		const { threeDRotate } = rotate || {};
		const { isProportion } = scale || {};
		const transforms = [];
		//skew
		if (isExist(skew)) {
			if (isExist(skew?.[device]?.x)) transforms.push(`skewX(${skew[device].x}deg)`);
			if (isExist(skew?.[device]?.y)) transforms.push(`skewY(${skew[device].y}deg)`);
		}
		//scale
		if (isProportion) {
			if (isExist(scale?.[device]?.scale)) transforms.push(`scale(${scale[device].scale})`);
		} else {
			if (isExist(scale?.[device]?.x)) transforms.push(`scaleX(${scale[device].x})`);
			if (isExist(scale?.[device]?.y)) transforms.push(`scaleY(${scale[device].y})`);
		}

		//rotate
		if (isExist(rotate)) {
			if (isExist(rotate?.[device]?.z)) transforms.push(`rotateZ(${rotate[device].z}deg)`);
			if (threeDRotate) {
				if (isExist(rotate?.[device]?.x)) transforms.push(`rotateX(${rotate[device].x}deg)`);
				if (isExist(rotate?.[device]?.y)) transforms.push(`rotateY(${rotate[device].y}deg)`);
			}
		}

		//offset
		if (isExist(offset)) {
			if (isExist(offset?.[device]?.x)) transforms.push(`translateX(${offset[device].x})`);
			if (isExist(offset?.[device]?.y)) transforms.push(`translateY(${offset[device].y})`);
		}

		//flip
		if (isExist(flipX)) transforms.push(flipX ? 'scaleX(-1)' : '');
		if (isExist(flipY)) transforms.push(flipY ? 'scaleY(-1)' : '');

		if (transforms.length === 0) return '';

		return isValidCSS('transform', transforms.join(' '));
	}

	const sl = isHover ? `${selector}:hover` : selector;
	// ${isExist(hover?.transition)?`transition:transform ${hover.transition}ms ease-in-out`:'' }

	return `
		${sl} {
			${generateTransformCSS(transform, 'desktop')}
		}
		${tabBreakpoint}{
			${sl} {
				${generateTransformCSS(transform, 'tablet')}
			}
		}
		${mobileBreakpoint}{
			${sl} {
				${generateTransformCSS(transform, 'mobile')}
			}
		}
	`;
}

export const getMaskCSS = (mask) => {
	const { isMask = false, shape = { type: 'circle' }, size = { type: 'contain', scale: '100%' }, position = { type: 'center center', x: 50, y: 50 }, repeat = 'no-repeat' } = mask || {};

	const svgShape = [{ svg: circle, type: 'circle' }, { svg: flower, type: 'flower' }, { svg: sketch, type: 'sketch' }, { svg: triangle, type: 'triangle' }, { svg: blob, type: 'blob' }, { svg: hexagon, type: 'hexagon' },];

	const getShape = (type) => svgShape.find((e) => e.type === type);
	// No type yet means Circle, the first option the Mask control shows.
	const shapeType = shape?.type || 'circle';
	const shapeSvg = 'custom' === shapeType ? null : getShape(shapeType)?.svg;

	// An unknown shape prints no mask instead of throwing.
	if (!isMask || ('custom' !== shapeType && !shapeSvg)) {
		return '';
	}

	const sizeType = oneOf(size?.type, ['contain', 'cover', 'custom', 'auto'], 'contain');
	const maskSize = 'custom' === sizeType ? (sanitizeCSSValue(size?.scale) || '100%') : sizeType;
	const maskRepeat = oneOf(repeat, ['no-repeat', 'repeat', 'repeat-x', 'repeat-y', 'round', 'space'], 'no-repeat');

	return `-webkit-mask-image: ${'custom' === shapeType ? safeCSSUrl(shape.url) : `url(${shapeSvg})`};
		-webkit-mask-size: ${maskSize};
		${position?.type === 'custom' ?
			`${isValidCSS('-webkit-mask-position-x', position.x)}
			${isValidCSS('-webkit-mask-position-y', position.y)}` :
			`${isValidCSS('-webkit-mask-position', position?.type)}`
		}
		${sizeType !== 'cover' ? `-webkit-mask-repeat: ${maskRepeat};` : ''}`;
}