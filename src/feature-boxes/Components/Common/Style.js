import { getBackgroundCSS, getIconCSS, getSeparatorCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, itemId = 'feature' }) => {
	const { features = [], columnGap, rowGap, textAlign, padding, iconMargin, titleTypo, titleMargin, sepMargin, descTypo } = attributes;

	const mainSl = `#${id}`;
	const featureBoxesSl = `${mainSl} .${prefix}`;
	const gFeatureSl = `${featureBoxesSl} .feature`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', descTypo)?.googleFontLink}
		${getTypoCSS(`${gFeatureSl} .featureTitle`, titleTypo)?.styles}
		${getTypoCSS(`${gFeatureSl} .featureDescription`, descTypo)?.styles}

		${featureBoxesSl}{
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
		}
		${gFeatureSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			padding: ${getSpaceCSS(padding)};
		}
		${gFeatureSl} .featureIcon{
			margin: ${getSpaceCSS(iconMargin)};
		}
		${gFeatureSl} .featureTitle{
			margin: ${getSpaceCSS(titleMargin)};
		}
		${gFeatureSl} .featureSeparator{
			margin: ${getSpaceCSS(sepMargin)};
		}

		${features.map((item, index) => {
			const { background, icon, iconWidth, titleColor, separator, descColor } = item;
			const featureSl = `${mainSl} #${itemId}-${index}`;

			return `
				${featureSl}{
					${getBackgroundCSS(background)}
				}
				${featureSl} .featureIcon i{
					${getIconCSS({ ...icon, gradient: icon?.gradient && sanitizeCSSValue(icon.gradient) })}
				}
				${featureSl} .featureIcon img{
					width: ${sanitizeCSSValue(iconWidth)};
				}
				${featureSl} .featureTitle{
					color: ${sanitizeCSSValue(titleColor)};
				}
				${featureSl} .featureSeparator{
					${getSeparatorCSS({ ...separator, height: separator?.height && sanitizeCSSValue(separator.height), style: separator?.style && sanitizeCSSValue(separator.style), color: separator?.color && sanitizeCSSValue(separator.color) })}
				}
				${featureSl} .featureDescription{
					color: ${sanitizeCSSValue(descColor)};
				}
			`;
		}).join(' ')}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;