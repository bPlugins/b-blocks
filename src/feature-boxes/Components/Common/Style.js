import { getBackgroundCSS, getIconCSS, getSeparatorCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, itemId = 'feature' }) => {
	const { features = [], columnGap, rowGap, textAlign, padding, iconMargin, titleTypo, titleMargin, sepMargin, descTypo } = attributes;

	const mainSl = `#${id}`;
	const featureBoxesSl = `${mainSl} .${prefix}`;
	const gFeatureSl = `${featureBoxesSl} .bBlocksFeatureBoxesItem`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', descTypo)?.googleFontLink}
		${getTypoCSS(`${gFeatureSl} .bBlocksFeatureBoxesTitle`, titleTypo)?.styles}
		${getTypoCSS(`${gFeatureSl} .bBlocksFeatureBoxesDescription`, descTypo)?.styles}

		${featureBoxesSl}{
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
		}
		${gFeatureSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			padding: ${getSpaceCSS(padding)};
		}
		${gFeatureSl} .bBlocksFeatureBoxesIcon{
			margin: ${getSpaceCSS(iconMargin)};
		}
		${gFeatureSl} .bBlocksFeatureBoxesTitle{
			margin: ${getSpaceCSS(titleMargin)};
		}
		${gFeatureSl} .bBlocksFeatureBoxesSeparator{
			margin: ${getSpaceCSS(sepMargin)};
		}

		${features.map((item, index) => {
			const { background, icon, iconWidth, titleColor, separator, descColor } = item;
			const featureSl = `${mainSl} #${itemId}-${index}`;

			return `
				${featureSl}{
					${getBackgroundCSS(background)}
				}
				${featureSl} .bBlocksFeatureBoxesIcon i{
					${getIconCSS({ ...icon, gradient: icon?.gradient && sanitizeCSSValue(icon.gradient) })}
				}
				${featureSl} .bBlocksFeatureBoxesIcon img{
					width: ${sanitizeCSSValue(iconWidth)};
				}
				${featureSl} .bBlocksFeatureBoxesTitle{
					color: ${sanitizeCSSValue(titleColor)};
				}
				${featureSl} .bBlocksFeatureBoxesSeparator{
					${getSeparatorCSS({ ...separator, height: separator?.height && sanitizeCSSValue(separator.height), style: separator?.style && sanitizeCSSValue(separator.style), color: separator?.color && sanitizeCSSValue(separator.color) })}
				}
				${featureSl} .bBlocksFeatureBoxesDescription{
					color: ${sanitizeCSSValue(descColor)};
				}
			`;
		}).join(' ')}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;