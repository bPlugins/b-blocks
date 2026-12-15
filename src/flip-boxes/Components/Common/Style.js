import { getBackgroundCSS, getBorderCSS, getColorsCSS, getIconCSS, getShadowCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { boxes, columnGap, rowGap, boxHeight, textAlign, boxPadding, iconMargin, titleTypo, titleMargin, descTypo, btnTypo, btnPadding } = attributes;

	const mainSl = `#${id}`;
	const gFlipBoxSl = `${mainSl} .flipBox`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', descTypo)?.googleFontLink}
		${getTypoCSS('', btnTypo)?.googleFontLink}
		${getTypoCSS(`${gFlipBoxSl} .flipTitle`, titleTypo)?.styles}
		${getTypoCSS(`${gFlipBoxSl} .flipDescription`, descTypo)?.styles}
		${getTypoCSS(`${gFlipBoxSl} .flipBtn`, btnTypo)?.styles}

		${mainSl} .${prefix}{ grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)}; }
		${gFlipBoxSl}{
			height: ${sanitizeCSSValue(boxHeight)};
		}
		${gFlipBoxSl} .box{
			text-align: ${sanitizeCSSValue(textAlign)};
			padding: ${getSpaceCSS(boxPadding)};
		}
		${gFlipBoxSl} i.flipIcon{
			margin: ${getSpaceCSS(iconMargin)};
		}
		${gFlipBoxSl} .flipTitle{
			margin: ${getSpaceCSS(titleMargin)};
		}
		${gFlipBoxSl} .flipBtn{
			padding: ${getSpaceCSS(btnPadding)};
		}
			
		${boxes.map((item, index) => {
			const { frontBG, backBG, border, shadow, frontIcon = {}, frontIconWidth = '70px', backIcon = {}, backIconWidth = '70px', frontTitleColor, backTitleColor, descColor, btnBorder, btnColors, btnHovColors } = item;

			const flipBoxSl = `${mainSl} #flipBox-${index}`;

			return `
				${flipBoxSl} .box{
					${getBorderCSS(border)}
					box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
				}
				${flipBoxSl} .box.front{
					${getBackgroundCSS(frontBG)}
				}
				${flipBoxSl} .box.back{
					${getBackgroundCSS(backBG)}
				}
				${flipBoxSl} img.flipIcon.frontIcon{
					width: ${sanitizeCSSValue(frontIconWidth)};
				}
				${flipBoxSl} i.flipIcon.frontIcon{
					${getIconCSS({ ...frontIcon, gradient: frontIcon?.gradient && sanitizeCSSValue(frontIcon.gradient) })}
				}
				${flipBoxSl} img.flipIcon.backIcon{
					width: ${sanitizeCSSValue(backIconWidth)};
				}
				${flipBoxSl} i.flipIcon.backIcon{
					${getIconCSS({ ...backIcon, gradient: backIcon?.gradient && sanitizeCSSValue(backIcon.gradient) })}
				}
				${flipBoxSl} .flipTitle.flipFrontTitle{
					color: ${sanitizeCSSValue(frontTitleColor)};
				}
				${flipBoxSl} .flipTitle.flipBackTitle{
					color: ${sanitizeCSSValue(backTitleColor)};
				}
				${flipBoxSl} .flipDescription{
					color: ${sanitizeCSSValue(descColor)};
				}
				${flipBoxSl} .flipBtn{
					${getColorsCSS(btnColors)}
					${getBorderCSS(btnBorder)}
				}
				${flipBoxSl} .flipBtn:hover{
					${getColorsCSS(btnHovColors)}
				}
			`;
		}).join(' ')}
		`.replace(/\s+/g, ' ')
	}} />;
}
export default Style;