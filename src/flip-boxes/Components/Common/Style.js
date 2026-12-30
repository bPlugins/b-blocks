import { getBackgroundCSS, getBorderCSS, getColorsCSS, getIconCSS, getShadowCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, itemId = 'flipBox' }) => {
	const { boxes, columnGap, rowGap, boxHeight, textAlign, boxPadding, iconMargin, titleTypo, titleMargin, descTypo, btnTypo, btnPadding } = attributes;

	const mainSl = `#${id}`;
	const gFlipBoxSl = `${mainSl} .bBlocksFlipBoxesItem`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', descTypo)?.googleFontLink}
		${getTypoCSS('', btnTypo)?.googleFontLink}
		${getTypoCSS(`${gFlipBoxSl} .bBlocksFlipBoxesTitle`, titleTypo)?.styles}
		${getTypoCSS(`${gFlipBoxSl} .bBlocksFlipBoxesDescription`, descTypo)?.styles}
		${getTypoCSS(`${gFlipBoxSl} .bBlocksFlipBoxesBtn`, btnTypo)?.styles}

		${mainSl} .${prefix}{ grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)}; }
		${gFlipBoxSl}{
			height: ${sanitizeCSSValue(boxHeight)};
		}
		${gFlipBoxSl} .bBlocksFlipBoxesBox{
			text-align: ${sanitizeCSSValue(textAlign)};
			padding: ${getSpaceCSS(boxPadding)};
		}
		${gFlipBoxSl} i.bBlocksFlipBoxesIcon{
			margin: ${getSpaceCSS(iconMargin)};
		}
		${gFlipBoxSl} .bBlocksFlipBoxesTitle{
			margin: ${getSpaceCSS(titleMargin)};
		}
		${gFlipBoxSl} .bBlocksFlipBoxesBtn{
			padding: ${getSpaceCSS(btnPadding)};
		}
			
		${boxes.map((item, index) => {
			const { frontBG, backBG, border, shadow, frontIcon = {}, frontIconWidth = '70px', backIcon = {}, backIconWidth = '70px', frontTitleColor, backTitleColor, descColor, btnBorder, btnColors, btnHovColors } = item;

			const flipBoxSl = `${mainSl} #${itemId}-${index}`;

			return `
				${flipBoxSl} .bBlocksFlipBoxesBox{
					${getBorderCSS(border)}
					box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
				}
				${flipBoxSl} .bBlocksFlipBoxesBox.bBlocksFlipBoxesFront{
					${getBackgroundCSS(frontBG)}
				}
				${flipBoxSl} .bBlocksFlipBoxesBox.bBlocksFlipBoxesBack{
					${getBackgroundCSS(backBG)}
				}
				${flipBoxSl} .bBlocksFlipBoxesFront img.bBlocksFlipBoxesIcon{
					width: ${sanitizeCSSValue(frontIconWidth)};
				}
				${flipBoxSl} .bBlocksFlipBoxesFront i.bBlocksFlipBoxesIcon{
					${getIconCSS({ ...frontIcon, gradient: frontIcon?.gradient && sanitizeCSSValue(frontIcon.gradient) })}
				}
				${flipBoxSl} .bBlocksFlipBoxesBack img.bBlocksFlipBoxesIcon{
					width: ${sanitizeCSSValue(backIconWidth)};
				}
				${flipBoxSl} .bBlocksFlipBoxesBack i.bBlocksFlipBoxesIcon{
					${getIconCSS({ ...backIcon, gradient: backIcon?.gradient && sanitizeCSSValue(backIcon.gradient) })}
				}
				${flipBoxSl} .bBlocksFlipBoxesFront .bBlocksFlipBoxesTitle{
					color: ${sanitizeCSSValue(frontTitleColor)};
				}
				${flipBoxSl} .bBlocksFlipBoxesBack .bBlocksFlipBoxesTitle{
					color: ${sanitizeCSSValue(backTitleColor)};
				}
				${flipBoxSl} .bBlocksFlipBoxesDescription{
					color: ${sanitizeCSSValue(descColor)};
				}
				${flipBoxSl} .bBlocksFlipBoxesBtn{
					${getColorsCSS(btnColors)}
					${getBorderCSS(btnBorder)}
				}
				${flipBoxSl} .bBlocksFlipBoxesBtn:hover{
					${getColorsCSS(btnHovColors)}
				}
			`;
		}).join(' ')}
		`.replace(/\s+/g, ' ')
	}} />;
}
export default Style;