import { getBackgroundCSS, getBorderCSS, getColorsCSS, getIconCSS, getShadowCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { infoBoxAlign, textAlign, width, background, padding, border, shadow, icon, iconMargin, titleTypo, titleColor, titleMargin, descTypo, descColor, descMargin, btnTypo, btnColors, btnHovColors, btnPadding, btnBorder } = attributes;

	const mainSl = `#${id}`;
	const infoBoxSl = `${mainSl} .${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', descTypo)?.googleFontLink}
		${getTypoCSS('', btnTypo)?.googleFontLink}
		${getTypoCSS(`${infoBoxSl} .bBlocksInfoBoxTitle`, titleTypo)?.styles}
		${getTypoCSS(`${infoBoxSl} .bBlocksInfoBoxDescription`, descTypo)?.styles}
		${getTypoCSS(`${infoBoxSl} .bBlocksInfoBoxButton`, btnTypo)?.styles}

		${mainSl}{
			text-align: ${sanitizeCSSValue(infoBoxAlign)};
		}
		${infoBoxSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			width: ${sanitizeCSSValue(['0px', '0%', '0em'].includes(width) ? 'auto' : width)};
			${getBackgroundCSS(background)}
			padding: ${getSpaceCSS(padding)};
			${getBorderCSS(border)}
			box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
		}
		${infoBoxSl} .bBlocksInfoBoxIcon{
			margin: ${getSpaceCSS(iconMargin)};
		}
		${infoBoxSl} .bBlocksInfoBoxIcon i{
			${getIconCSS({ ...icon, gradient: icon?.gradient && sanitizeCSSValue(icon.gradient) })}
		}
		${infoBoxSl} .bBlocksInfoBoxTitle{
			color: ${sanitizeCSSValue(titleColor)};
			margin: ${getSpaceCSS(titleMargin)};
		}
		${infoBoxSl} .bBlocksInfoBoxDescription{
			color: ${sanitizeCSSValue(descColor)};
			margin: ${getSpaceCSS(descMargin)};
		}
		${infoBoxSl} .bBlocksInfoBoxButton{
			${getColorsCSS(btnColors)}
			padding: ${getSpaceCSS(btnPadding)};
			${getBorderCSS(btnBorder)}
		}
		${infoBoxSl} .bBlocksInfoBoxButton:hover{
			${getColorsCSS(btnHovColors)}
		}
	`}} />;
}
export default Style;