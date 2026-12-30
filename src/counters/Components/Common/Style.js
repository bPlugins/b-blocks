import { getBackgroundCSS, getBorderCSS, getIconCSS, getShadowCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, itemId = 'counter' }) => {
	const { counters = [], columnGap, rowGap, background, padding, textAlign, counterWidth, counterHeight, iconSize, numberTypo, labelTypo, counterPadding, counterBorder, counterShadow } = attributes;

	const mainSl = `#${id}`;
	const countersSl = `${mainSl} .${prefix}`;
	const gCounterSl = `${countersSl} .bBlocksCountersItem`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', numberTypo)?.googleFontLink}
		${getTypoCSS('', labelTypo)?.googleFontLink}
		${getTypoCSS(`${gCounterSl} .bBlocksCountersNumber`, numberTypo)?.styles}
		${getTypoCSS(`${gCounterSl} .bBlocksCountersLabel`, labelTypo)?.styles}
		
		${countersSl}{
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
			${getBackgroundCSS(background)}
			padding: ${getSpaceCSS(padding)};
		}
		${gCounterSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			width: ${sanitizeCSSValue('0px' === counterWidth || '0%' === counterWidth || '0em' === counterWidth ? '250px' : counterWidth)};
			height: ${sanitizeCSSValue('0px' === counterHeight || '0%' === counterHeight || '0em' === counterHeight ? '250px' : counterHeight)};
			padding: ${getSpaceCSS(counterPadding)};
			${getBorderCSS(counterBorder)}
			box-shadow: ${sanitizeCSSValue(getShadowCSS(counterShadow))};
		}
		${gCounterSl} .bBlocksCountersIcon,
		${gCounterSl} .bBlocksCountersIconLabel{
			font-size: ${sanitizeCSSValue(iconSize || 50)}px;
		}

		${counters?.map((item, index) => {
			const { background, icon, number, label } = item;
			const counterSl = `${mainSl} #${itemId}-${index}`;

			return `
				${counterSl} .bBlocksCountersItem{
					${getBackgroundCSS(background)}
				}
				${counterSl} .bBlocksCountersIcon i,
				${counterSl} .bBlocksCountersIconLabel i{
					${getIconCSS({ ...icon, gradient: icon?.gradient && sanitizeCSSValue(icon.gradient) })}
					font-size: inherit;
				}
				${counterSl} .bBlocksCountersNumber{
					color: ${sanitizeCSSValue(number.color)};
				}
				${counterSl} .bBlocksCountersLabel{
					color: ${sanitizeCSSValue(label.color)};
				}
			`;
		}).join(' ')}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;