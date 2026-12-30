import { getShadowCSS, getSpaceCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, itemId = 'priceItem', isStandard }) => {
	const { pricingTables, columnGap, rowGap, textAlign, padding, shadow } = attributes;

	const mainSl = `#${id}`;
	const tableSl = `${mainSl} .${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${tableSl}{
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
			text-align: ${sanitizeCSSValue(textAlign)};
			padding: ${sanitizeCSSValue(isStandard ? '30px 0' : '0')}
		}
		${tableSl} .bBlocksPricingTableItem{
			padding: ${getSpaceCSS(padding)};
			box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
		}

		${pricingTables?.map((priceTable, index) => {
			const { color } = priceTable;

			const defPriceTableSelect = `${tableSl} #${itemId}-${index} .bBlocksPricingTableItem`;
			const priceTableSelect = hasClass => `${mainSl}.is-style-${hasClass} .${prefix} #${itemId}-${index} .bBlocksPricingTableItem`;

			return `
				${defPriceTableSelect} .bBlocksPricingTableName,
				${priceTableSelect('basic')} .bBlocksPricingTableAmountWrap,
				${priceTableSelect('standard')} .bBlocksPricingTableAmountWrap{
					color: ${sanitizeCSSValue(color)};
				}
				${defPriceTableSelect} .bBlocksPricingTableLink,
				${priceTableSelect('basic')} .bBlocksPricingTableName,
				${priceTableSelect('standard')}::before,
				${priceTableSelect('ultimate')} .bBlocksPricingTableAmountWrap{
					color: #fff;
					background-color: ${sanitizeCSSValue(color)};
				}
				${priceTableSelect('basic')} .bBlocksPricingTableName::before{
					border-top-color: ${sanitizeCSSValue(color)};
				}
			`;
		}).join(' ')}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;