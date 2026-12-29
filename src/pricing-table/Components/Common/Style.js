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
				${defPriceTableSelect} .priceName,
				${priceTableSelect('basic')} .priceAmountWrap,
				${priceTableSelect('standard')} .priceAmountWrap{
					color: ${sanitizeCSSValue(color)};
				}
				${defPriceTableSelect} .priceLink,
				${priceTableSelect('basic')} .priceName,
				${priceTableSelect('standard')}::before,
				${priceTableSelect('ultimate')} .priceAmountWrap{
					color: #fff;
					background-color: ${sanitizeCSSValue(color)};
				}
				${priceTableSelect('basic')} .priceName::before{
					border-top-color: ${sanitizeCSSValue(color)};
				}
			`;
		}).join(' ')}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;