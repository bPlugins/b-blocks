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
		${getTypoCSS(`${gPriceSl} .bBlocksPriceListsName`, nameTypo)?.styles}
		${getTypoCSS(`${gPriceSl} .bBlocksPriceListsDescription`, descTypo)?.styles}
		${getTypoCSS(`${gPriceSl} .bBlocksPriceListsPrice`, priceTypo)?.styles}

		${priceListsSl}{
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
		}
		${gPriceSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			padding: ${getSpaceCSS(padding)};
		}
		${gPriceSl} .bBlocksPriceListsImage{
			margin: ${getSpaceCSS(imgMargin)};
		}
		${gPriceSl} .bBlocksPriceListsName{
			margin: ${getSpaceCSS(nameMargin)};
		}
		${gPriceSl} .bBlocksPriceListsDescription{
			margin: ${getSpaceCSS(descMargin)};
		}

		${products.map((item, index) => {
			const { background, imgBorder, nameColor, descColor, priceColor, separator } = item;
			const priceSl = `${mainSl} #${itemId}-${index}`;

			return `
				${priceSl}{
					${getBackgroundCSS(background)}
				}
				${priceSl} .bBlocksPriceListsImage{
					${getBorderCSS(imgBorder)}
				}
				${priceSl} .bBlocksPriceListsName{
					color: ${sanitizeCSSValue(nameColor)};
				}
				${priceSl} .bBlocksPriceListsDescription{
					color: ${sanitizeCSSValue(descColor)};
				}
				${priceSl} .bBlocksPriceListsPrice{
					color: ${sanitizeCSSValue(priceColor)};
				}
				${priceSl} .bBlocksPriceListsSeparator{
					${getSeparatorCSS({ ...separator, height: separator?.height && sanitizeCSSValue(separator.height), style: separator?.style && sanitizeCSSValue(separator.style), color: separator?.color && sanitizeCSSValue(separator.color) })}
				}
			`;
		}).join(' ')}
	`}} />;
}
export default Style;