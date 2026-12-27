import { getBackgroundCSS, getBorderCSS, getIconCSS, getShadowCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { socials, alignment, background, size, padding, margin, border, shadow } = attributes;

	const mainSl = `#${id}`;
	const ssSl = `${mainSl} ul.${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${mainSl}{
			text-align: ${sanitizeCSSValue(alignment)};
		}
		${ssSl} li.${prefix}Icon{
			font-size: ${sanitizeCSSValue(size)};
			${getBackgroundCSS(background)}
			width: calc( ${sanitizeCSSValue(size)} + ${sanitizeCSSValue(padding)} + ${sanitizeCSSValue(padding)} );
			height: calc( ${sanitizeCSSValue(size)} + ${sanitizeCSSValue(padding)} + ${sanitizeCSSValue(padding)} );
			margin: 0 calc( ${sanitizeCSSValue(margin)} / 2 );
			${getBorderCSS(border)}
			box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow) || 'none')};
		}
		${ssSl} li.${prefix}Icon img{
			width: ${sanitizeCSSValue(size)};
		}

		${socials?.map((item, index) => `
			${ssSl} li.${prefix}Icon-${index} i{
				${getIconCSS({ ...item?.icon, gradient: item?.icon?.gradient && sanitizeCSSValue(item?.icon.gradient) })}
				font-size: inherit;
			}`
		).join(' ')}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;