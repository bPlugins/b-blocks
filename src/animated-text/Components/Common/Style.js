import { getBackgroundCSS, getBorderCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';
import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { textAlign, background, typography, color, padding, border } = attributes;

	const animatedTextSl = `#${id} .${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', typography)?.googleFontLink}
		${getTypoCSS(`${animatedTextSl} .bBlocksAnimatedTextContent`, typography)?.styles}

		${animatedTextSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			${getBackgroundCSS(background)}
			padding: ${getSpaceCSS(padding)};
			${getBorderCSS(border)}
		}
		${animatedTextSl} .bBlocksAnimatedTextContent{
			color: ${sanitizeCSSValue(color)};
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;