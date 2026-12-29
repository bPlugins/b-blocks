import { getBackgroundCSS, getBorderCSS, getSeparatorCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, itemId = 'priceItem' }) => {
	const { products = [], columnGap, rowGap, textAlign, padding, imgMargin, nameTypo, nameMargin, descTypo, descMargin, priceTypo } = attributes;

	const mainSl = `#${id}`;
	const priceListsSl = `${mainSl} .${prefix}`;
	const gPriceSl = `${priceListsSl} .bBlocksPriceListsItem`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', nameTypo)?.googleFontLink}
		${getTypoCSS('', descTypo)?.googleFontLink}
		${getTypoCSS('', priceTypo)?.googleFontLink}
		${getTypoCSS(`${gPriceSl} .productName`, nameTypo)?.styles}
		${getTypoCSS(`${gPriceSl} .productDescription`, descTypo)?.styles}
		${getTypoCSS(`${gPriceSl} .productPrice`, priceTypo)?.styles}

		${priceListsSl}{
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
		}
		${gPriceSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			padding: ${getSpaceCSS(padding)};
		}
		${gPriceSl} .productImage{
			margin: ${getSpaceCSS(imgMargin)};
		}
		${gPriceSl} .productName{
			margin: ${getSpaceCSS(nameMargin)};
		}
		${gPriceSl} .productDescription{
			margin: ${getSpaceCSS(descMargin)};
		}

		${products.map((item, index) => {
			const { background, imgBorder, nameColor, descColor, priceColor, separator } = item;
			const priceSl = `${mainSl} #${itemId}-${index}`;

			return `
				${priceSl}{
					${getBackgroundCSS(background)}
				}
				${priceSl} .productImage{
					${getBorderCSS(imgBorder)}
				}
				${priceSl} .productName{
					color: ${sanitizeCSSValue(nameColor)};
				}
				${priceSl} .productDescription{
					color: ${sanitizeCSSValue(descColor)};
				}
				${priceSl} .productPrice{
					color: ${sanitizeCSSValue(priceColor)};
				}
				${priceSl} .productSeparator{
					${getSeparatorCSS({ ...separator, height: separator?.height && sanitizeCSSValue(separator.height), style: separator?.style && sanitizeCSSValue(separator.style), color: separator?.color && sanitizeCSSValue(separator.color) })}
				}
			`;
		}).join(' ')}
	`}} />;
}
export default Style;