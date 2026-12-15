import { getBackgroundCSS, getBorderCSS, getColorsCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { columnGap, rowGap, isContentEqualHight, sliderHeight, fImgFitting = 'cover', contentAlign, contentBG, contentPadding, border, sliderPageColor, sliderPageWidth, sliderPageHeight, sliderPageBorder, sliderPrevNextColor, titleTypo, titleColor, titleMargin, metaTypo, metaTextColor, metaLinkColor, metaIconColor, metaColorsOnImage, metaMargin, excerptAlign, excerptTypo, excerptColor, excerptMargin, readMoreAlign, readMoreTypo, readMoreColors, readMoreHovColors, readMorePadding, readMoreBorder } = attributes;

	const mainSl = `#${id}`;
	const articleSl = `${mainSl} .${prefix}Article`;
	const sliderPostsSl = `${mainSl} .${prefix}LayoutSlider`;
	const postReadMoreSl = `${articleSl} .${prefix}ElReadMore`;
	const postTitleSl = `${articleSl} .${prefix}ElTitle`;
	const postMetaSl = `${articleSl} .${prefix}ElMeta`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', metaTypo)?.googleFontLink}
		${getTypoCSS('', excerptTypo)?.googleFontLink}
		${getTypoCSS('', readMoreTypo)?.googleFontLink}
		${getTypoCSS(`${postTitleSl}, ${postTitleSl} a`, titleTypo)?.styles}
		${getTypoCSS(`${postMetaSl}, ${postMetaSl} *, ${articleSl} .${prefix}ElThumbCats`, metaTypo)?.styles}
		${getTypoCSS(`${articleSl} .${prefix}ElExcerpt`, excerptTypo)?.styles}
		${getTypoCSS(`${postReadMoreSl} a`, readMoreTypo)?.styles}

		${articleSl}{
			${getBorderCSS(border)}
		}
		${mainSl} .${prefix}SLDefault,
		${mainSl} .${prefix}SLSideImage{
			text-align: ${sanitizeCSSValue(contentAlign)};
			${getBackgroundCSS(contentBG)}
		}

		${articleSl} .${prefix}ElTexts{
			padding: ${getSpaceCSS(contentPadding)};
		}
		${mainSl} .${prefix}SLOverlay .${prefix}ElTexts{
			${getBackgroundCSS(contentBG)}
			align-items: ${sanitizeCSSValue('left' === contentAlign ? 'flex-start' : 'right' === contentAlign ? 'flex-end' : 'center' === contentAlign ? 'center' : '')}
		}

		${postTitleSl}, ${postTitleSl} a{
			text-align: ${sanitizeCSSValue(contentAlign)};
			color: ${sanitizeCSSValue(titleColor)};
		}
		${postTitleSl}{
			margin: ${getSpaceCSS(titleMargin)};
		}
		${postMetaSl}{
			justify-content: ${sanitizeCSSValue('left' === contentAlign ? 'flex-start' : 'right' === contentAlign ? 'flex-end' : 'center')};
			color: ${sanitizeCSSValue(metaTextColor)};
			margin: ${getSpaceCSS(metaMargin)};
		}
		${postMetaSl} a{
			color: ${sanitizeCSSValue(metaLinkColor)};
		}
		${postMetaSl} .dashicons{
			color: ${sanitizeCSSValue(metaIconColor)};
		}
		${articleSl} .${prefix}ElThumb img, ${articleSl}.${prefix}SLOverlay img{
			object-fit: ${sanitizeCSSValue(fImgFitting)};
		}
		${articleSl} .${prefix}ElThumbCats a{
			${getColorsCSS(metaColorsOnImage)}
		}
		${articleSl} .${prefix}ElExcerpt{
			text-align: ${sanitizeCSSValue(excerptAlign)};
			color: ${sanitizeCSSValue(excerptColor)};
			margin: ${getSpaceCSS(excerptMargin)};
		}
		${postReadMoreSl}{
			text-align: ${sanitizeCSSValue(readMoreAlign)};
		}
		${postReadMoreSl} a{
			${getColorsCSS(readMoreColors)}
			padding: ${getSpaceCSS(readMorePadding)};
			${getBorderCSS(readMoreBorder)}
		}
		${postReadMoreSl} a:hover{
			${getColorsCSS(readMoreHovColors)}
		}

		${mainSl} .${prefix}LayoutGrid,
		${mainSl} .${prefix}LayoutGrid1{
			grid-gap: ${sanitizeCSSValue(rowGap)}px ${sanitizeCSSValue(columnGap)}px;
			align-items: ${sanitizeCSSValue(false === isContentEqualHight ? 'start' : 'initial')};
		}

		${sliderPostsSl},
		${sliderPostsSl} .swiper-slide article{
			min-height: ${sanitizeCSSValue(sliderHeight)};
		}
		${sliderPostsSl} .swiper-pagination .swiper-pagination-bullet{
			background: ${sanitizeCSSValue(sliderPageColor)};
			width: ${sanitizeCSSValue(sliderPageWidth)};
			height: ${sanitizeCSSValue(sliderPageHeight)};
			${getBorderCSS(sliderPageBorder)}
		}
		${sliderPostsSl} .swiper-button-prev,
		${sliderPostsSl} .swiper-button-next{
			color: ${sanitizeCSSValue(sliderPrevNextColor)};
		}
	`.replace(/\s+/g, ' ')
	}} />
}
export default Style;