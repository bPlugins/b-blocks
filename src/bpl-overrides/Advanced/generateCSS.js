// Override of bpl-tools v3.1.2 Advanced/generateCSS.js. Why: free plugin (TRL-1). The free Advanced panel
// (Advanced/Free.js) has no Motion, Floating, Position, Transform, Mask or video background, so the free build
// no longer applies saved values of those sections either (Pro keeps them). Entrance animations play through
// assets/js/bblocks-reveal.js, not AOS. Imports point back at bpl-tools.
import { isExist } from '../../../../bpl-tools/utils/common';
import { deskBreakpoint, mobileBreakpoint, tabBreakpoint } from '../../../../bpl-tools/utils/data';
import { getAdvBGCSS, getBorderBoxCSS, getBoxCSS, getMultiShadowCSS, getOverlayCSS, isValidCSS } from '../../../../bpl-tools/utils/getCSS';

const dimensionCSS = (dimension) => {
	const { padding, margin, height, width } = dimension || {};

	const hwCSS = (p, v) => isValidCSS(p, v);

	const heightWidthCSS = (type, obj, d) => hwCSS(type, obj?.[type]?.[d]) + hwCSS(`min-${type}`, obj?.min?.[d]) + hwCSS(`max-${type}`, obj?.max?.[d]);

	const pCSS = (p) => isValidCSS('padding', getBoxCSS(p));
	const mCSS = (m) => isValidCSS('margin', getBoxCSS(m));

	return {
		desktop: pCSS(padding?.desktop) + mCSS(margin?.desktop) + heightWidthCSS('height', height, 'desktop') + heightWidthCSS('width', width, 'desktop'),

		tablet: pCSS(padding?.tablet) + mCSS(margin?.tablet) + heightWidthCSS('height', height, 'tablet') + heightWidthCSS('width', width, 'tablet'),

		mobile: pCSS(padding?.mobile) + mCSS(margin?.mobile) + heightWidthCSS('height', height, 'mobile') + heightWidthCSS('width', width, 'mobile')
	}
}

const borderShadowCSS = (borderShadow) => {
	const { normal, hover } = borderShadow || {};

	const stateGenerate = (state) => {
		const { border, radius, shadow } = state || {};

		const radiusCSS = isValidCSS('border-radius', getBoxCSS(radius));
		const shadowCSS = isValidCSS('box-shadow', getMultiShadowCSS(shadow, 'box'));

		return getBorderBoxCSS(border) + radiusCSS + shadowCSS;
	}

	return {
		normal: stateGenerate(normal),
		hover: stateGenerate(hover)
	}
}

const visibilityCSS = (visibility) => {
	const { zIndex, overflow } = visibility || {};

	const overflowCSS = ['auto', 'hidden', 'visible', 'scroll', 'clip'].includes(overflow) ? `overflow: ${overflow};` : '';
	const zIndexCSS = device => `${isValidCSS('z-index', zIndex?.[device])} ${isValidCSS('position', isExist(zIndex?.[device]) ? 'relative' : '')}`

	return {
		desktop: zIndexCSS('desktop') + overflowCSS,
		tablet: zIndexCSS('tablet'),
		mobile: zIndexCSS('mobile')
	}
}

const responsiveCSS = (responsive, isBackend) => {
	const { desktop = false, tablet = false, mobile = false } = responsive || {};

	const css = isBackend ? 'opacity: 0.5;' : 'display: none;';

	const resCSS = val => val ? css : '';

	return {
		desktop: resCSS(desktop),
		tablet: resCSS(tablet),
		mobile: resCSS(mobile)
	}
}

const transitionCSS = (background, borderShadow) => {
	// Saved timings are numbers; anything else falls back to the default.
	const time = (value, fallback) => (isExist(value) && Number.isFinite(Number(value))) ? Number(value) : fallback;

	const bgT = time(background?.transition, 0.4);
	const bsT = time(borderShadow?.transition, 0.4);

	return `transition: background ${bgT}s, border ${bsT}s, border-radius ${bsT}s, box-shadow ${bsT}s;`
}

export const animationFn = (animation, id, isBackend) => {
	const selector = isBackend ? `#${id} > div` : `#${id}`;
	const element = document.querySelector(selector);
	if (element && animation && animation.type) {

		element.setAttribute('data-aos', animation.type);
		element.setAttribute('data-aos-duration', animation.duration * 1000 || 400);
		element.setAttribute('data-aos-delay', animation.delay * 1000 || 0);

		// assets/js/bblocks-reveal.js picks the element up (it watches data-aos).

		if (isBackend) {
			const observer = new IntersectionObserver((entries) => {
				entries.forEach(entry => {
					if (entry.intersectionRatio > 0.5) {
						element.classList.add('aos-animate');
					} else { element.classList.remove('aos-animate'); }
				});
			}, { threshold: [0.5] });

			observer.observe(element);
		}

	}
};

export const generateCSS = (id, advanced, isBackend = false, isFirstChild = true) => {
	const { dimension, background, borderShadow, animation, visibility, responsive, css = '' } = advanced || {};

	const selector = isBackend ? `#${id}>div>div${isFirstChild ? ':first-child' : ''}` : `#${id}>div`;

	// !isBackend && animationFn(animation, id);
	animationFn(animation, id, isBackend);

	const dCSS = dimensionCSS(dimension).desktop + visibilityCSS(visibility).desktop + transitionCSS(background, borderShadow);
	const tCSS = dimensionCSS(dimension).tablet + visibilityCSS(visibility).tablet + responsiveCSS(responsive, isBackend).tablet;
	const mCSS = dimensionCSS(dimension).mobile + visibilityCSS(visibility).mobile + responsiveCSS(responsive, isBackend).mobile;

	const nCSS = borderShadowCSS(borderShadow).normal;
	const hCSS = borderShadowCSS(borderShadow).hover;

	const resCSS = responsiveCSS(responsive, isBackend).desktop;

	return `
		${(dCSS || nCSS) ? `${selector} {
			${dCSS}
			${nCSS}
		}` : ''}
		${(hCSS) ? `${selector}:hover {
			${hCSS}
		}` : ''}

		${resCSS ? `${deskBreakpoint} {
			${selector}{
				${resCSS}
			}
		}` : ''}

		${tCSS ? `${tabBreakpoint} {
			${selector}{
				${tCSS}
			}
		}` : ''}

		${mCSS ? `${mobileBreakpoint} {
			${selector}{
				${mCSS}
			}
		}` : ''}

		${getAdvBGCSS('video' === background?.normal?.type ? {} : background?.normal, selector)}
		${getAdvBGCSS('video' === background?.hover?.type ? {} : background?.hover, selector, true)}
		${getOverlayCSS(background?.overlay, selector)}
		${getOverlayCSS(background?.hoverOverlay, selector, true)}
		${css}
	`.replace(/\s+/g, ' ');
}
export default generateCSS;