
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
		${getTypoCSS(`${mainEl} .layoutSection .bBlocksTestimonialsItem .name`, nameTypo)?.styles}
		${getTypoCSS(`${mainEl} .layoutSection .bBlocksTestimonialsItem .deg`, degTypo)?.styles}
		${getTypoCSS(`${mainEl} .layoutSection .bBlocksTestimonialsItem .reviewText`, textTypo)?.styles}

		${mainEl} .slider-layout .swiper-slide {
			 
		} 

		${mainEl} .layoutSection {
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
		}

		${mainEl} .theme_2 .bBlocksTestimonialsItem .bBlocksTestimonialsTop, ${mainEl} .masonry .bBlocksTestimonialsItem .bBlocksTestimonialsTop {
			background:${sanitizeCSSValue(grid2Bg)};
			padding:${sanitizeCSSValue(getBoxValue(grid2Padding))};
		}

		${mainEl} .masonry .bBlocksTestimonialsItem .bBlocksTestimonialsTop::after {
			border-right: 27px solid ${sanitizeCSSValue(grid2Bg)};
		}

		${mainEl} .theme_4 .bBlocksTestimonialsItem .bBlocksTestimonialsBottom{
			border-top:${sanitizeCSSValue(border?.width)} ${sanitizeCSSValue(border?.style)} ${sanitizeCSSValue(border?.color)};
		}

		${mainEl} .theme_4 .bBlocksTestimonialsItem .bBlocksTestimonialsInfo {
			border-left: ${sanitizeCSSValue(border?.width)} ${sanitizeCSSValue(border?.style)} ${sanitizeCSSValue(border?.color)};
		}

		${mainEl} .layoutSection .bBlocksTestimonialsItem {
			background:${sanitizeCSSValue(background)};
			padding:${sanitizeCSSValue(getBoxValue(padding))};
			${getBorderCSS(border)};
			box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
		}
 
		${mainEl} .layoutSection .bBlocksTestimonialsItem .img{
			width:${sanitizeCSSValue(image?.width)}px;
			height:${sanitizeCSSValue(image?.height)}px;
			${getBorderCSS(imgBorder)};
		}

		${mainEl} .layoutSection .bBlocksTestimonialsItem .name{
			color:${sanitizeCSSValue(nameColor)};
		}

		${mainEl} .layoutSection .bBlocksTestimonialsItem .deg{
			color:${sanitizeCSSValue(degColor)};
		}

		${mainEl} .layoutSection .bBlocksTestimonialsItem .reviewText{
			color:${sanitizeCSSValue(textColor)};
		}

	`}} />;
}
export default Style;