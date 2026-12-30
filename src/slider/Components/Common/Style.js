import { primaryColor, secondaryColor } from '../../../../../bpl-tools/utils/data';
import { getBackgroundCSS, getBorderCSS, getColorsCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix, defaultChildPositions } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { slides = [], sliderWidth, sliderHeight, sliderBG = {}, sliderPadding = {}, pageColor, pageWidth, pageHeight, pageBorder, prevNextColor, sliderAlign, isTitle, titleTypo, isDesc, descTypo, isBtn, btnTypo, btnPadding, btnBorder } = attributes;

	const mainSl = `#${id}`;
	const sliderSl = `${mainSl} .${prefix}`;
	const gSlideSl = `${sliderSl} .swiper-slide`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', descTypo)?.googleFontLink}
		${getTypoCSS('', btnTypo)?.googleFontLink}
		${getTypoCSS(`${gSlideSl} .bBlocksSliderTitle`, titleTypo)?.styles}
		${getTypoCSS(`${gSlideSl} .bBlocksSliderDesc`, descTypo)?.styles}
		${getTypoCSS(`${gSlideSl} .bBlocksSliderBtn`, btnTypo)?.styles}

		${mainSl}{
			text-align: ${sanitizeCSSValue(sliderAlign)};
			height: ${sanitizeCSSValue(sliderHeight)};
		}
		${sliderSl}{
			width: ${sanitizeCSSValue(sliderWidth)};
			height: ${sanitizeCSSValue(sliderHeight)};
			${getBackgroundCSS(sliderBG)};
			padding: ${getSpaceCSS(sliderPadding)};
		}

		${gSlideSl} .bBlocksSliderBtn{
			padding: ${getSpaceCSS(btnPadding)};
			${getBorderCSS(btnBorder)}
		}

		${sliderSl} .swiper-pagination .swiper-pagination-bullet{
			background: ${sanitizeCSSValue(pageColor)};
			width: ${sanitizeCSSValue(pageWidth)};
			height: ${sanitizeCSSValue(pageHeight)};
			${getBorderCSS(pageBorder)}
		}
		
		${sliderSl} .swiper-button-prev, ${sliderSl} .swiper-button-next{
			color: ${sanitizeCSSValue(prevNextColor)};
		}

		@media only screen and (max-width: 1024px) {
			${sliderSl} .swiper-pagination{
				display: block;
			}
			${sliderSl} .swiper-button-prev, ${sliderSl} .swiper-button-next{
				display: flex;
			}
		}
		@media only screen and (max-width: 640px) { 
			${sliderSl} .swiper-pagination{
				display: block;
			}
			${sliderSl} .swiper-button-prev, ${sliderSl} .swiper-button-next{
				display: flex;
			}
		}

		${slides.map((item, index) => {
			const { background, border = {}, childPositions = defaultChildPositions, title, titleColor, description, descColor, btnText, btnColors, btnHovColors } = item;

			const totalChild = (isTitle && title ? 1 : 0) + (isDesc && description ? 1 : 0) + (isBtn && btnText ? 1 : 0);

			const slideSl = `${mainSl} .swiper-wrapper .bBlocksSliderSlide-${index}`;
			const contentSl = `${slideSl} .bBlocksSliderContent`;

			let childElPositionCSS = '';
			for (let i = 0; i < totalChild; i++) {
				const { top, right, bottom, left } = childPositions[i] || {};

				const posV = top > bottom ? `bottom: ${sanitizeCSSValue(bottom)}%;` : `top: ${sanitizeCSSValue(top)}%;`;
				const posH = left > right ? `right: ${sanitizeCSSValue(right)}%;` : `left: ${sanitizeCSSValue(left)}%;`;

				childElPositionCSS += `${contentSl} > *:nth-child(${i + 1}){${posV}${posH}}`;
			}

			return `
				${slideSl}{
					${getBackgroundCSS(background)}
					${getBorderCSS(border) || ''}
				}
				${slideSl} .bBlocksSliderTitle{
					color: ${sanitizeCSSValue(titleColor || '#fff')};
				}
				${slideSl} .bBlocksSliderDesc{
					color: ${sanitizeCSSValue(descColor || '#fff')};
				}
				${slideSl} .bBlocksSliderBtn{
					${getColorsCSS(btnColors) || `color: #fff; background: ${sanitizeCSSValue(primaryColor)};`}
				}
				${slideSl} .bBlocksSliderBtn:hover{
					${getColorsCSS(btnHovColors) || `color: #fff; background: ${sanitizeCSSValue(secondaryColor)};`}
				}
				${childElPositionCSS}
			`;
		}).join('')}
		`.replace(/\s+/g, ' ')
	}} />;
}
export default Style;