import { getBackgroundCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { background, width, height, alignment } = attributes;

	const mainSl = `#${id}`;
	const chartSl = `${mainSl} .${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainSl}{
			text-align: ${sanitizeCSSValue(alignment)};
		}
		${chartSl}{
			height: ${sanitizeCSSValue(height)};
		}
		${chartSl},
		${mainSl} .bBlocksChartDownloadArea{
			width: ${sanitizeCSSValue(width)};
		}
		${chartSl} canvas{
			${getBackgroundCSS(background)};
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;