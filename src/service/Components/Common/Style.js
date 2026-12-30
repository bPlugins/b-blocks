import { getBackgroundCSS, getBorderCSS, getIconCSS } from '../../../../../bpl-tools/utils/getCSS';

import { childPrefix } from '../../../services/utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { background, hoverBG, icon, iconWidth, iconBorder, titleColor, descColor, linkIconColor, linkBGColor, linkBGHovColor } = attributes;

	const mainSl = `#${id}`;
	const serviceSl = `${mainSl} .${childPrefix}`;
	const iconSl = `${serviceSl} .bBlocksServiceIcon`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${serviceSl}{
			${getBackgroundCSS(background)}
		}
		${serviceSl} .bBlocksServiceBgLayer{
			${getBackgroundCSS(hoverBG)}
		}

		${serviceSl} .bBlocksServiceTitle{
			color: ${sanitizeCSSValue(titleColor)};
		}
		${iconSl}{
			${getBorderCSS(iconBorder)}
		}
		${iconSl} i{
			${getIconCSS({ ...icon, gradient: icon?.gradient && sanitizeCSSValue(icon.gradient) })}
		}
		${iconSl} img{
			width: ${sanitizeCSSValue(iconWidth)};
		}
		${serviceSl} .bBlocksServiceDescription{
			color: ${sanitizeCSSValue(descColor)};
		}
		${serviceSl} .bBlocksServiceButton a{
			background-color: ${sanitizeCSSValue(linkBGColor)};
		}
		${mainSl}:hover .${childPrefix} .bBlocksServiceButton a{
			background-color: ${sanitizeCSSValue(linkBGHovColor)};
		}
		${serviceSl} .bBlocksServiceButton a svg{
			fill: ${sanitizeCSSValue(linkIconColor)};
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;