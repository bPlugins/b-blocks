import { getBorderCSS, getColorsCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { mailtoAlign, btnTypo, btnColors, btnHovColors, btnPadding, btnBorder } = attributes;

	const mailtoSl = `#${id} .${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', btnTypo)?.googleFontLink}
		${getTypoCSS(`${mailtoSl} a.bBlocksMailtoButton`, btnTypo)?.styles}

		${mailtoSl}{
			text-align: ${sanitizeCSSValue(mailtoAlign)};
		}
		${mailtoSl} a.bBlocksMailtoButton{
			${getColorsCSS(btnColors)}
			padding: ${getSpaceCSS(btnPadding)};
			${getBorderCSS(btnBorder)}
			box-shadow: 0px 5px 20px 0px ${sanitizeCSSValue(btnColors?.bg)};
		}
		${mailtoSl} a.bBlocksMailtoButton:hover{
			${getColorsCSS(btnHovColors)}
			box-shadow: 0px 5px 20px 0px ${sanitizeCSSValue(btnHovColors?.bg)};
		}
	`}} />;
}
export default Style;