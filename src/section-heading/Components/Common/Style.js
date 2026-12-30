import { getSeparatorCSS, getSpaceCSS, getTypoCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

import { prefix } from '../../utils/data';

const Style = ({ attributes, id }) => {
	const { textAlign, titleTypo, titleColor, titleMargin, separator, sepMargin, descTypo, descColor, descMargin } = attributes;

	const headingSl = `#${id} .${prefix}`;
	const titleSl = `${headingSl} .bBlocksSectionHeadingTitle`;
	const descSl = `${headingSl} .bBlocksSectionHeadingDescription`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', descTypo)?.googleFontLink}
		${getTypoCSS(titleSl, titleTypo)?.styles}
		${getTypoCSS(descSl, descTypo)?.styles}

		${headingSl}{
			${isValidCSS('text-align', textAlign)}
		}
		${titleSl}{
			${isValidCSS('color', titleColor)}
			margin: ${getSpaceCSS(titleMargin)};
		}
		${headingSl} .bBlocksSectionHeadingSeparator{
			${getSeparatorCSS({ ...separator, height: separator?.height && sanitizeCSSValue(separator.height), style: separator?.style && sanitizeCSSValue(separator.style), color: separator?.color && sanitizeCSSValue(separator.color) })}
			margin: ${getSpaceCSS(sepMargin)};
		}
		${descSl}{
			${isValidCSS('color', descColor)}
			margin: ${getSpaceCSS(descMargin)};
		}
	`}} />;
}
export default Style;