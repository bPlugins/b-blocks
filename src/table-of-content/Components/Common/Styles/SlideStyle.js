/* eslint-disable no-unused-vars */
import { isValidCSS } from '../../../../../../bpl-tools/utils/getCSS';
import { sanitizeCSSValue } from '../../../../../../bpl-tools/utils/common';

const SlideStyle = ({ attributes, id }) => {
	const { slideTitle, slideList, sticky, boxList } = attributes;
	const blockSl = `#${id}`;
	const slideContainer = `${blockSl} .slide-container`;
	const titleWrapper = `${slideContainer} .slide-titleSubWrapper`;
	const subTitleWrapper = `${titleWrapper} .slide-title`;
	const title = `${subTitleWrapper} .slide-title-heading`;
	const slideListWrapper = `${slideContainer} .slide-list-items`;
	const list = `${slideListWrapper} .slide-list`;
	return <style>
		{`
	${subTitleWrapper} {
	margin-top:${sanitizeCSSValue(slideTitle.space.desktop)};
	margin-bottom: ${sanitizeCSSValue(slideTitle.spaceBottom.desktop)};
	}
	${subTitleWrapper}::after {
	background-color: ${sanitizeCSSValue(slideTitle.slideBarColor)};
	}

	${list} {
	margin-bottom:${sanitizeCSSValue(slideList.space.desktop)};
	}

	${list}>a{
	color:${sanitizeCSSValue(boxList.nTxtColor)};
	font-size:${sanitizeCSSValue(slideList.fontSize.desktop)};
	}
	${list} a:hover{
		color:${sanitizeCSSValue(boxList.hTxtColor)};
	}
	${list} .item-active{
	color:${sanitizeCSSValue(boxList.hTxtColor)} !important;
	}
	${list}::after {
	background-color: ${sanitizeCSSValue(boxList.nBarColor)};
	}
	${slideContainer}:hover .slide-list::after{
	background-color:${sanitizeCSSValue(boxList.hBarColor)};
	} 
	${slideContainer}.sticky {
	${isValidCSS('width', sticky.width.desktop)}
	z-index: ${sanitizeCSSValue(sticky.zIndex.desktop)} !important;
	}
	${['left', 'right'].map((val) => `${slideContainer}.sticky.${val}{
		${val}:${sanitizeCSSValue(sticky[val].desktop)};
	}`).join('')}

${['top', 'bottom']
				.map(
					(val) => `${slideContainer}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].desktop)}
}`
				)
				.join('')}
${sticky.verticalAlign === 'center' ? `${slideContainer}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}

        
@media screen and (min-width: 1024px) {
${slideContainer}.sticky {
  z-index: ${sanitizeCSSValue(sticky.zIndex.desktop)} !important;
  position:${sanitizeCSSValue(sticky.device.includes('Desktop') ? 'fixed' : 'initial')};
}

${['left', 'right']
				.map(
					(val) => `${slideContainer}.sticky.${val}{
  ${val}:${sanitizeCSSValue(sticky[val].desktop)};
}`
				)
				.join('')}
${['top', 'bottom']
				.map(
					(val) => `${slideContainer}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].desktop)}
}`
				)
				.join('')}
        ${sticky.verticalAlign === 'center' ? `${slideContainer}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}

        ${subTitleWrapper} {
  margin-top:${sanitizeCSSValue(slideTitle.space.desktop)};
  margin-bottom: ${sanitizeCSSValue(slideTitle.spaceBottom.desktop)};
}
        ${list} {
          margin-bottom:${sanitizeCSSValue(slideList.space.desktop)};
        }
        ${slideListWrapper}>${list}>a{
          font-size:${sanitizeCSSValue(slideList.fontSize.desktop)};
        }
        }

@media only screen and (min-width:641px) and (max-width: 1024px) {
        ${slideContainer}.sticky {
        ${isValidCSS('width', sticky.width.tablet)}
          z-index: ${sanitizeCSSValue(sticky.zIndex.tablet)} !important;
          position:${sanitizeCSSValue(sticky.device.includes('Tablet') ? 'fixed' : 'initial')};
        }
        ${['left', 'right']
				.map(
					(val) => `${slideContainer}.sticky.${val}{
            ${val}:${sanitizeCSSValue(sticky[val].tablet)};
          }`
				)
				.join('')}
        ${['top', 'bottom']
				.map(
					(val) => `${slideContainer}.sticky.${val}{
        ${val}:${sanitizeCSSValue(sticky[val].tablet)}
        }`
				)
				.join('')}
        ${sticky.verticalAlign === 'center' ? `${slideContainer}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}
        ${subTitleWrapper} {
          margin-top:${sanitizeCSSValue(slideTitle.space.tablet)};
          margin-bottom: ${sanitizeCSSValue(slideTitle.spaceBottom.tablet)};
        }
        ${list} {
          margin-bottom:${sanitizeCSSValue(slideList.space.tablet)};
        }
        ${list}>a{
          font-size:${sanitizeCSSValue(slideList.fontSize.tablet)};
        }
        }

        @media only screen and (max-width: 640px) {
        ${slideContainer}.sticky {
        ${isValidCSS('width', sticky.width.mobile)}
          z-index: ${sanitizeCSSValue(sticky.zIndex.mobile)} !important;
          position:${sanitizeCSSValue(sticky.device.includes('Mobile') ? 'fixed' : 'initial')};
        }

${['left', 'right']
				.map(
					(val) => `${slideContainer}.sticky.${val}{
    ${val}:${sanitizeCSSValue(sticky[val].mobile)};
  }`
				)
				.join('')}
  ${['top', 'bottom']
				.map(
					(val) => `${slideContainer}.sticky.${val}{
  ${val}:${sanitizeCSSValue(sticky[val].mobile)}
  }`
				)
				.join('')}
        ${sticky.verticalAlign === 'center' ? `${slideContainer}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}
        ${subTitleWrapper} {
          margin-top:${sanitizeCSSValue(slideTitle.space.mobile)};
          margin-bottom: ${sanitizeCSSValue(slideTitle.spaceBottom.mobile)};
        }
        ${list} {
          margin-bottom:${sanitizeCSSValue(slideList.space.mobile)};
        }
        ${list}>a{
          font-size:${sanitizeCSSValue(slideList.fontSize.mobile)};
        }
        }

    `}
	</style>
};
export default SlideStyle;
