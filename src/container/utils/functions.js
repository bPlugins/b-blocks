import { mobileBreakpoint, tabBreakpoint } from '../../../../bpl-tools/utils/data';
import { sanitizeCSSValue } from '../../../../bpl-tools/utils/common';

export const shapeCSS = (shape, id) => {
	const { top, bottom } = shape || {};
	const { color: tColor, isFlip: tIsFlip, isFront: tIsFront, width: tWidth, height: tHeight } = top || {};
	const { isUpload: bIsUpload, color: bColor, isFlip: bIsFlip, isFront: bIsFront, width: bWidth, height: bHeight } = bottom || {};

	const tShapedSl = `#${id} .bBlocksContainerShapeTop`;
	const bShapedSl = `#${id} .bBlocksContainerShapeBottom`;

	return `
		${tShapedSl}{
			${tHeight?.desktop ? `height: ${sanitizeCSSValue(tHeight?.desktop)};` : ''}
			color: ${sanitizeCSSValue(tColor)};
			${tIsFront ? `z-index: 4;` : ''}
		}

		${tShapedSl} svg, ${tShapedSl} img{
			${tWidth?.desktop ? `width: ${sanitizeCSSValue(tWidth?.desktop)};` : ''}
			${tHeight?.desktop ? `height: ${sanitizeCSSValue(tHeight?.desktop)};` : ''}
			fill: ${sanitizeCSSValue(tColor)};
			${tIsFlip ? `transform: translateX(0%) rotateY(180deg);` : ''}
		}

		${tShapedSl} svg *{
			fill: ${sanitizeCSSValue(tColor)};
		}

		${bShapedSl}{
			${bHeight?.desktop ? `height: ${sanitizeCSSValue(bHeight?.desktop)};` : ''}
			color: ${sanitizeCSSValue(bColor)};
			${bIsFront ? `z-index: 4;` : ''}
		}
		${bShapedSl} svg, ${bShapedSl} img{
			${bWidth?.desktop ? `width: ${sanitizeCSSValue(bWidth?.desktop)};` : ''}
			${bHeight?.desktop ? `height: ${sanitizeCSSValue(bHeight?.desktop)};` : ''}
			fill: ${sanitizeCSSValue(bColor)};
			${bIsFlip ? `transform: translateX(0%) rotateX(180deg);` : `transform: rotate(180deg);`}
			${bIsUpload ? `transform: none;` : ''}
		}
		${bShapedSl} svg *{
			color: ${sanitizeCSSValue(bColor)};
			fill: ${sanitizeCSSValue(bColor)};
		}
		
		${tabBreakpoint}{
			${tShapedSl} svg, ${tShapedSl} img{
				${tWidth?.tablet ? `width: ${sanitizeCSSValue(tWidth?.tablet)};` : ''}
				${tHeight?.tablet ? `height: ${sanitizeCSSValue(tHeight?.tablet)};` : ''}
			}
			${bShapedSl} svg, ${bShapedSl} img{
				${bWidth?.tablet ? `width: ${sanitizeCSSValue(bWidth?.tablet)};` : ''}
				${bHeight?.tablet ? `height: ${sanitizeCSSValue(bHeight?.tablet)};` : ''}
			}
		}

		${mobileBreakpoint}{
			${tShapedSl} svg, ${tShapedSl} img{
				${tWidth?.mobile ? `width: ${sanitizeCSSValue(tWidth?.mobile)};` : ''}
				${tHeight?.mobile ? `height: ${sanitizeCSSValue(tHeight?.mobile)};` : ''}
			}
			${bShapedSl} svg, ${bShapedSl} img{
				${bWidth?.mobile ? `width: ${sanitizeCSSValue(bWidth?.mobile)};` : ''}
				${bHeight?.mobile ? `height: ${sanitizeCSSValue(bHeight?.mobile)};` : ''}
			}
		}
	`.replace(/\s+/g, ' ');
}