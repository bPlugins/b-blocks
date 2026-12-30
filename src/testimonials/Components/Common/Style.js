
import { getBoxValue } from '../../../../../bpl-tools/utils/functions';
import { getBorderCSS, getShadowCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { columnGap, rowGap, background, padding, border, shadow, image, imgBorder, nameTypo, nameColor, degTypo, degColor, textTypo, textColor, expandedTypo, grid2Bg, grid2Padding } = attributes;

	const mainEl = `#${id}`;
	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', nameTypo)?.googleFontLink}
		${getTypoCSS('', degTypo)?.googleFontLink}
		${getTypoCSS('', textTypo)?.googleFontLink}
		${getTypoCSS('', expandedTypo)?.googleFontLink}
		${getTypoCSS(`${mainEl} .bBlocksTestimonialsLayout .bBlocksTestimonialsItem .bBlocksTestimonialsName`, nameTypo)?.styles}
		${getTypoCSS(`${mainEl} .bBlocksTestimonialsLayout .bBlocksTestimonialsItem .bBlocksTestimonialsDeg`, degTypo)?.styles}
		${getTypoCSS(`${mainEl} .bBlocksTestimonialsLayout .bBlocksTestimonialsItem .bBlocksTestimonialsReviewText`, textTypo)?.styles}

		${mainEl} .bBlocksTestimonialsLayout-slider .swiper-slide {
			 
		} 

		${mainEl} .bBlocksTestimonialsLayout {
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
		}

		${mainEl} .bBlocksTestimonialsTheme-theme_2 .bBlocksTestimonialsItem .bBlocksTestimonialsTop {
			background:${sanitizeCSSValue(grid2Bg)};
			padding:${sanitizeCSSValue(getBoxValue(grid2Padding))};
		}

		${mainEl} .bBlocksTestimonialsTheme-theme_4 .bBlocksTestimonialsItem .bBlocksTestimonialsBottom{
			border-top:${sanitizeCSSValue(border?.width)} ${sanitizeCSSValue(border?.style)} ${sanitizeCSSValue(border?.color)};
		}

		${mainEl} .bBlocksTestimonialsTheme-theme_4 .bBlocksTestimonialsItem .bBlocksTestimonialsInfo {
			border-inline-start: ${sanitizeCSSValue(border?.width)} ${sanitizeCSSValue(border?.style)} ${sanitizeCSSValue(border?.color)};
		}

		${mainEl} .bBlocksTestimonialsLayout .bBlocksTestimonialsItem {
			background:${sanitizeCSSValue(background)};
			padding:${sanitizeCSSValue(getBoxValue(padding))};
			${getBorderCSS(border)};
			box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
		}
 
		${mainEl} .bBlocksTestimonialsLayout .bBlocksTestimonialsItem .bBlocksTestimonialsImg{
			width:${sanitizeCSSValue(image?.width)}px;
			height:${sanitizeCSSValue(image?.height)}px;
			${getBorderCSS(imgBorder)};
		}

		${mainEl} .bBlocksTestimonialsLayout .bBlocksTestimonialsItem .bBlocksTestimonialsName{
			color:${sanitizeCSSValue(nameColor)};
		}

		${mainEl} .bBlocksTestimonialsLayout .bBlocksTestimonialsItem .bBlocksTestimonialsDeg{
			color:${sanitizeCSSValue(degColor)};
		}

		${mainEl} .bBlocksTestimonialsLayout .bBlocksTestimonialsItem .bBlocksTestimonialsReviewText{
			color:${sanitizeCSSValue(textColor)};
		}

	`}} />;
}
export default Style;