import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';
import { getBorderCSS, getColorsCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';

const Style = ({ attributes, id }) => {
	const { alignment, width, border, labelTypo, labelColors, labelPadding, capTypo, capColors, capPadding } = attributes;

	const mainSl = `#${id}`;
	const imgCompareSl = `${mainSl} .${prefix}`;
	const wrapperSl = `${imgCompareSl} .b-blocks-comparison-wrapper`;
	const labelSl = `${wrapperSl} .b-blocks-label`;
	const capSl = `${imgCompareSl} .b-blocks-caption`;
	const sliderSl = `${wrapperSl} .b-blocks-comparison-slider-handle`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', labelTypo)?.googleFontLink}
		${getTypoCSS('', capTypo)?.googleFontLink}
		${getTypoCSS(labelSl, labelTypo)?.styles}
		${getTypoCSS(capSl, capTypo)?.styles}

		${mainSl}{
			text-align: ${sanitizeCSSValue(alignment)};
		}
		${imgCompareSl}{
			width: ${sanitizeCSSValue(width)};
			${getBorderCSS(border)}
		}

		${labelSl}{
			${getColorsCSS(labelColors)}
			padding: ${getSpaceCSS(labelPadding)};
		}
		${capSl}{
			${getColorsCSS(capColors)}
			padding: ${getSpaceCSS(capPadding)};
		}

		${sliderSl}::before{
			content:"";
			width: 2px;
			background: #fff;
		}
		${sliderSl}::after{
			content:"";
			width: 2px;
			background: #fff;
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;