import { getBackgroundCSS, getBorderBoxCSS, getBoxCSS, getMultiShadowCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { alignment, width, height, background = {}, progressBarColor = '', posterColor = '', btnColor = '', btnBg = {}, btnBorder = {}, btnRadius = {}, btnShadow = [] } = attributes;

	const mainSl = `#${id} .${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainSl}{
			text-align: ${sanitizeCSSValue(alignment)};
		}
		${mainSl} model-viewer{
			width: ${sanitizeCSSValue(['0px', '0%', '0em'].includes(width) ? 'auto' : width)};
			height: ${sanitizeCSSValue(['0px', '0%', '0em'].includes(height) ? '350px' : height)};
		}
		${mainSl} model-viewer{
			${getBackgroundCSS(background)}
			${progressBarColor ? `--progress-bar-color: ${sanitizeCSSValue(progressBarColor)};` : ''}
			${posterColor ? `--poster-color: ${sanitizeCSSValue(posterColor)};` : ''}
		}
		${mainSl} .bBlocks3DViewerBtn, ${mainSl} .bBlocks3DViewerSelectors select{
			${btnColor ? `color: ${sanitizeCSSValue(btnColor)};` : ''}
			${getBackgroundCSS(btnBg)}
			${Object.keys(btnBorder).length ? getBorderBoxCSS(btnBorder) : ''}
			${isValidCSS('border-radius', getBoxCSS(btnRadius))}
			${isValidCSS('box-shadow', getMultiShadowCSS(btnShadow))}
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;