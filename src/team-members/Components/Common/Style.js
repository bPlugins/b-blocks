import { getBackgroundCSS, getBorderCSS, getColorsCSS, getMultiShadowCSS, getSeparatorCSS, getSpaceCSS, getTypoCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, itemId = 'teamMember' }) => {
	const { members = [], columnGap, rowGap, layout, textAlign, padding, photoWidth, photoMargin, nameTypo, nameMargin, titleTypo, titleMargin, sepMargin, bioTypo, bioMargin, socialSize, socialIconMargin } = attributes;

	const mainSl = `#${id}`;
	const membersSl = `${mainSl} .${prefix}`;
	const gMemberSl = `${membersSl} .teamMember`;
	const gMemberDetailsSl = `${gMemberSl} .memberDetails`;
	const gMemberSocialSl = `${gMemberDetailsSl} .memberSocial`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', nameTypo)?.googleFontLink}
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', bioTypo)?.googleFontLink}
		${getTypoCSS(`${gMemberDetailsSl} .memberName`, nameTypo)?.styles}
		${getTypoCSS(`${gMemberDetailsSl} .memberTitle`, titleTypo)?.styles}
		${getTypoCSS(`${gMemberDetailsSl} .memberBio`, bioTypo)?.styles}

		${membersSl}{
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
		}
		${gMemberSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			padding: ${getSpaceCSS(padding)};
		}
		${gMemberSl} .memberPhoto{
			width: ${sanitizeCSSValue(photoWidth)};
			margin: ${sanitizeCSSValue('horizontal' === layout ? '0 20px 0 0' : `${getSpaceCSS(photoMargin)}`)};
		}
		${gMemberDetailsSl} .memberName{
			margin: ${getSpaceCSS(nameMargin)};
		}
		${gMemberDetailsSl} .memberTitle{
			margin: ${getSpaceCSS(titleMargin)};
		}
		${gMemberDetailsSl} .memberSeparator{
			margin: ${getSpaceCSS(sepMargin)};
		}
		${gMemberDetailsSl} .memberBio{
			margin: ${getSpaceCSS(bioMargin)};
		}
		${gMemberSocialSl} .icon,
		${gMemberSocialSl} .memberSocialAdd{
			margin: ${getSpaceCSS(socialIconMargin)};
		}
		${gMemberSocialSl} .icon i,
		${gMemberSocialSl} .memberSocialAdd i{
			font-size: ${sanitizeCSSValue(socialSize)};
			width: ${sanitizeCSSValue(socialSize)};
		}

		${members.map((item, index) => {
			const { background, border, shadow, photoBorder, nameColor, titleColor, separator, bioColor, socialIconColors, iconStyle = {} } = item;

			const memberSl = `${mainSl} #${itemId}-${index}`;
			const memberDetailsSl = `${memberSl} .memberDetails`;
			const memberSocialSl = `${memberDetailsSl} .memberSocial`;

			return `
				${memberSl}{
					${getBackgroundCSS(background)}
					${getBorderCSS(border)}
					box-shadow: ${sanitizeCSSValue(getMultiShadowCSS(shadow?.shadow || (shadow?.color ? [shadow] : shadow)))};
				}
				${memberSl} .memberPhoto{
					${getBorderCSS(photoBorder)}
				}
				${memberDetailsSl} .memberName{
					color: ${sanitizeCSSValue(nameColor)};
				}
				${memberDetailsSl} .memberTitle{
					color: ${sanitizeCSSValue(titleColor)};
				}
				${memberSl} .memberSeparator{
					${getSeparatorCSS({ ...separator, height: separator?.height && sanitizeCSSValue(separator.height), style: separator?.style && sanitizeCSSValue(separator.style), color: separator?.color && sanitizeCSSValue(separator.color) })}
				}
				${memberDetailsSl} .memberBio{
					color: ${sanitizeCSSValue(bioColor)};
				}
				${memberSocialSl}{
					justify-content: ${sanitizeCSSValue('center' === textAlign ? 'center' : 'right' === textAlign ? 'flex-end' : 'flex-start')}
				}
				${memberSocialSl} li a{
					${getColorsCSS(socialIconColors)}
					${getBorderCSS(iconStyle?.normal?.border)}
					${isValidCSS('box-shadow', getMultiShadowCSS(iconStyle?.normal?.shadow))}
					transition:all 0.2s ease-in-out;
				}
				${memberSocialSl} li a:hover{
					${getColorsCSS(iconStyle?.hover?.socialIconColors)}
					${getBorderCSS(iconStyle?.hover?.border)}
					${isValidCSS('box-shadow', getMultiShadowCSS(iconStyle?.hover?.shadow))}
				}
				${memberSocialSl} li.isSelected{
					border: 2px solid ${sanitizeCSSValue(socialIconColors?.bg)};
				}
				${memberSocialSl} li.memberSocialAdd button i{
					color: ${sanitizeCSSValue(socialIconColors?.bg)};
				}
			`;
		}).join(' ')}
		`.replace(/\s+/g, ' ')
	}} />;
}
export default Style;