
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
		${getTypoCSS(`${mainEl} .layoutSection .single .name`, nameTypo)?.styles}
		${getTypoCSS(`${mainEl} .layoutSection .single .deg`, degTypo)?.styles}
		${getTypoCSS(`${mainEl} .layoutSection .single .reviewText`, textTypo)?.styles}

		${mainEl} .slider-layout .swiper-slide {
			 
		} 

		${mainEl} .layoutSection {
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
		}

		${mainEl} .theme_2 .single .top, ${mainEl} .masonry .single .top {
			background:${sanitizeCSSValue(grid2Bg)};
			padding:${sanitizeCSSValue(getBoxValue(grid2Padding))};
		}

		${mainEl} .masonry .single .top::after {
			border-right: 27px solid ${sanitizeCSSValue(grid2Bg)};
		}

		${mainEl} .theme_4 .single .bottom{
			border-top:${sanitizeCSSValue(border?.width)} ${sanitizeCSSValue(border?.style)} ${sanitizeCSSValue(border?.color)};
		}

		${mainEl} .theme_4 .single .info {
			border-left: ${sanitizeCSSValue(border?.width)} ${sanitizeCSSValue(border?.style)} ${sanitizeCSSValue(border?.color)};
		}

		${mainEl} .layoutSection .single {
			background:${sanitizeCSSValue(background)};
			padding:${sanitizeCSSValue(getBoxValue(padding))};
			${getBorderCSS(border)};
			box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
		}
 
		${mainEl} .layoutSection .single .img{
			width:${sanitizeCSSValue(image?.width)}px;
			height:${sanitizeCSSValue(image?.height)}px;
			${getBorderCSS(imgBorder)};
		}

		${mainEl} .layoutSection .single .name{
			color:${sanitizeCSSValue(nameColor)};
		}

		${mainEl} .layoutSection .single .deg{
			color:${sanitizeCSSValue(degColor)};
		}

		${mainEl} .layoutSection .single .reviewText{
			color:${sanitizeCSSValue(textColor)};
		}

	`}} />;
}
export default Style;