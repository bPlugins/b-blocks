import { isExist, sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';
import { primaryColor, secondaryColor } from '../../../../../bpl-tools/utils/data';
import { getBorderCSS, getColorsCSS, getMultiShadowCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';

const Style = ({ attributes, id }) => {
	const { isFullWidth, addCSS, alignment, typography, colors, hovColors, padding, border, shadow, buttonHover } = attributes;

	const mainSl = `#${id}`;
	const btnSl = `${mainSl} .${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', typography)?.googleFontLink}
		${getTypoCSS(btnSl, typography)?.styles}

		${mainSl}{
			text-align: ${sanitizeCSSValue(alignment)};
		}
		${btnSl}:not(.btnEditor){
			display: inline-flex;
		}
		${btnSl}.btnEditor{
			opacity: 1;
		}
		${btnSl}{
			${getColorsCSS(colors) || `color: #fff; background-color: ${sanitizeCSSValue(primaryColor)};`}
			width: ${sanitizeCSSValue(isFullWidth ? '100%' : 'auto')};
			padding: ${sanitizeCSSValue(getSpaceCSS(padding) || '10px 20px')};
			${getBorderCSS(border) || 'border-radius: 5px;'}
			box-shadow: ${sanitizeCSSValue(getMultiShadowCSS(shadow?.shadow || shadow) || 'none')};
		}
		${btnSl}:hover{
			${getColorsCSS(hovColors) || `color: #fff; background-color: ${sanitizeCSSValue(secondaryColor)};`}
			${isExist(buttonHover?.shadow)? `box-shadow: ${sanitizeCSSValue(getMultiShadowCSS(buttonHover?.shadow)) };` : ''}
			${isExist(buttonHover?.border)? getBorderCSS(buttonHover?.border) : ''}
			${isExist(buttonHover?.padding) ? `padding: ${getSpaceCSS(buttonHover?.padding)}`:''  }
		}
		${addCSS}
		`.replace(/\s+/g, ' ')
	}} />;
}
export default Style;