import { mobileBreakpoint, tabBreakpoint } from '../../../../../bpl-tools/utils/data';
import { getBoxCSS, getColorsCSS, getTypoCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';
import generateCSS from '../../../../../bpl-tools/Advanced/generateCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, isBackend = false }) => {
	const { layout, style, captionStyle, image, advanced } = attributes;
	const { width, height, isAutoHeight, isAutoFit, fitOptionType } = layout;
	const { hoverEffect, optionType, alignment,  normalEffect="", effectOptions={} } = style;
	const { normal={}, hover={} } = effectOptions;
	const { typo, desktop, tablet, mobile, colors } = captionStyle;

	const mainSl = `#${id} .${prefix}`;
	const imageSl = `${mainSl} .bBlocksAdvancedImageFigure`;
	const captionSl = `${imageSl} .bBlocksAdvancedImageCaption`;

	const animationFunc = (prefix, t, d, dl, i) => `bBlocksAdvancedImage-${sanitizeCSSValue(t)} ${sanitizeCSSValue(d)}ms ${t == prefix + 'Spin' ? 'linear' : t === prefix + 'Ping' ? 'cubic-bezier(0, 0, 0.2, 1)' : 'ease-in-out'} ${sanitizeCSSValue(dl)}ms ${sanitizeCSSValue(i)};`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', typo)?.googleFontLink}
		${getTypoCSS(captionSl, typo)?.styles}

		${mainSl}{
			align-items:${sanitizeCSSValue(alignment.desktop)};
		}

		${imageSl}{
			width : ${sanitizeCSSValue('featured' === image.sourceType || image.source?.url ? width.desktop : '100%')};
			height: ${sanitizeCSSValue(isAutoHeight ? 'auto' : height.desktop)};
			border-radius: ${sanitizeCSSValue(optionType === 'rounded' ? '15px' : optionType === 'square' ? '0px' : (optionType === 'Circle' ? '100%' : '0'))};
			${isValidCSS("clip-path", optionType === 'Triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' :
			optionType === 'Rhombus' ? 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' :
				optionType === 'Octagon' ? 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' :
					optionType === 'square' ? 'inset(0%)' : '')}
		}

		${mainSl} img{
			${isAutoFit ?
				`object-fit: ${sanitizeCSSValue(fitOptionType)};` : isValidCSS('object-fit', optionType === 'Triangle' || optionType === 'Octagon' || optionType === 'Rhombus' ? 'cover' : '')
			}
			${isValidCSS("transform", hoverEffect === "zoomOut" ? 'scale(1.5)' : '')}
			filter: ${sanitizeCSSValue(hoverEffect === 'blur' ? 'blur(3px)' : 'blur(0px)')};
		}
		${mainSl}:hover img{
			${isValidCSS('transform', hoverEffect === 'zoomIn' ? 'scale(1.5)' : hoverEffect === 'zoomOut' ? 'scale(1)' : '')}
			${isValidCSS('filter', hoverEffect === 'blur' ? 'blur(0px)' : "")}
		}

		${imageSl}{
			animation:${animationFunc('n', normalEffect, normal?.duration, normal?.delay, normal?.iteration === 'number' ? normal?.iterationCount : normal?.iteration)}
		}

		${imageSl}:hover{
			animation:${animationFunc('h', hoverEffect, hover?.duration, hover?.delay, hover?.iteration === 'number' ? hover?.iterationCount : hover?.iteration)}
		}

		${captionSl}{
			width: ${sanitizeCSSValue(desktop.width ? desktop.width : '100%')};
			text-align:${sanitizeCSSValue(desktop.textAlign)};
			${getColorsCSS(colors)}
			${isValidCSS('padding', getBoxCSS(desktop.padding))}
			${isValidCSS('margin', getBoxCSS(desktop.margin))}
			${captionAlignment(desktop.vAlign, desktop.hAlign)}
		}

		${tabBreakpoint}{
			${mainSl}{
				align-items:${sanitizeCSSValue(alignment.tablet)};
			}

			${imageSl}{
				width : ${sanitizeCSSValue('featured' === image.sourceType || image.source?.url ? width.tablet : '100%')};
				height: ${sanitizeCSSValue(isAutoHeight ? 'auto' : height.tablet)};
			}

			${captionSl}{
				width: ${sanitizeCSSValue(tablet.width ? tablet.width : '100%')};
				text-align:${sanitizeCSSValue(tablet.textAlign)};
				${isValidCSS('padding', getBoxCSS(tablet.padding))}
				${isValidCSS('margin', getBoxCSS(tablet.margin))}
				${captionAlignment(tablet.vAlign, tablet.hAlign)}
			}
		}
			
		${mobileBreakpoint}{
			${mainSl}{
				align-items:${sanitizeCSSValue(alignment.mobile)};
			}

			${imageSl}{
				width : ${sanitizeCSSValue('featured' === image.sourceType || image.source?.url ? width.mobile : '100%')};
				height: ${sanitizeCSSValue(isAutoHeight ? 'auto' : height.mobile)};
			}

			${captionSl}{
				width: ${sanitizeCSSValue(mobile.width ? mobile.width : '100%')};
				text-align:${sanitizeCSSValue(mobile.textAlign)};
				${isValidCSS('padding', getBoxCSS(mobile.padding))}
				${isValidCSS('margin', getBoxCSS(mobile.margin))}
				${captionAlignment(mobile.vAlign, mobile.hAlign)}
			}
		}
		${generateCSS(id, advanced, isBackend)}
	`}} />
}
export default Style;

const captionAlignment = (v, h) => `
	${h === "left" ? 'left: 0; right: auto;' : h === "center" ? `left:50%;${v !== "middle" ? "transform: translateX(-50%);" : ""}` : "right:0;left:auto;"}
	${v === "top" ? "top:0;bottom:auto;" : v === "middle" ? `top:50%;${h !== "center" ? "transform: translateY(-50%);" : ""}` : "bottom:0;top:auto;"}
	${(h === "center" && v === "middle") ? "transform:translateY(-50%) translateX(-50%);" : ""}
`;