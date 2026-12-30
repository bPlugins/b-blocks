import { getColorsCSS, getBorderCSS, getShadowCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';
import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { width, alignment, textAlign, typography, colors, padding, border, shadow } = attributes;

	const mainAlertSl = `#${id} .${prefix}`;
	const alertSl = `${mainAlertSl} .bBlocksAlertBox`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', typography)?.googleFontLink}
		${getTypoCSS(alertSl, typography)?.styles}

		${alertSl}{
			text-align: ${sanitizeCSSValue(alignment)};
		}
		${alertSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			width: ${sanitizeCSSValue(['0px', '0%', '0em'].includes(width) ? 'auto' : width)};
			${getColorsCSS(colors)}
			padding: ${getSpaceCSS(padding)};
			${getBorderCSS(border)}
			box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
		}
		${alertSl} .bBlocksAlertIcon{
			font-size: ${sanitizeCSSValue(typography?.fontSize?.desktop)};
			color: ${sanitizeCSSValue(colors?.color)};
		}
		${alertSl} .bBlocksAlertClose{
			color: ${sanitizeCSSValue(colors?.color)};
		}
		@media only screen and (max-width: 1024px) {
			${alertSl} .bBlocksAlertIcon{
				font-size: ${sanitizeCSSValue(typography?.fontSize?.tablet)};
			}
		}
		@media only screen and (max-width: 640px) {
			${alertSl} .bBlocksAlertIcon{
				font-size: ${sanitizeCSSValue(typography?.fontSize?.mobile)};
			}c
		}
		`.replace(/\s+/g, ' ')
	}} />;
}
export default Style;