import { getBackgroundCSS, getBorderCSS, getColorsCSS, getMultiShadowCSS, getSeparatorCSS, getSpaceCSS, getTypoCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, itemId = 'teamMember' }) => {
	const { members = [], columnGap, rowGap, layout, textAlign, padding, photoWidth, photoMargin, nameTypo, nameMargin, titleTypo, titleMargin, sepMargin, bioTypo, bioMargin, socialSize, socialIconMargin } = attributes;

	const mainSl = `#${id}`;
	const membersSl = `${mainSl} .${prefix}`;
	const gMemberSl = `${membersSl} .bBlocksTeamMembersItem`;
	const gMemberDetailsSl = `${gMemberSl} .bBlocksTeamMembersDetails`;
	const gMemberSocialSl = `${gMemberDetailsSl} .bBlocksTeamMembersSocial`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', nameTypo)?.googleFontLink}
		${getTypoCSS('', titleTypo)?.googleFontLink}
		${getTypoCSS('', bioTypo)?.googleFontLink}
		${getTypoCSS(`${gMemberDetailsSl} .bBlocksTeamMembersName`, nameTypo)?.styles}
		${getTypoCSS(`${gMemberDetailsSl} .bBlocksTeamMembersTitle`, titleTypo)?.styles}
		${getTypoCSS(`${gMemberDetailsSl} .bBlocksTeamMembersBio`, bioTypo)?.styles}

		${membersSl}{
			grid-gap: ${sanitizeCSSValue(rowGap)} ${sanitizeCSSValue(columnGap)};
		}
		${gMemberSl}{
			text-align: ${sanitizeCSSValue(textAlign)};
			padding: ${getSpaceCSS(padding)};
		}
		${gMemberSl} .bBlocksTeamMembersPhoto{
			width: ${sanitizeCSSValue(photoWidth)};
			margin: ${sanitizeCSSValue('horizontal' === layout ? '0 20px 0 0' : `${getSpaceCSS(photoMargin)}`)};
		}
		${gMemberDetailsSl} .bBlocksTeamMembersName{
			margin: ${getSpaceCSS(nameMargin)};
		}
		${gMemberDetailsSl} .bBlocksTeamMembersTitle{
			margin: ${getSpaceCSS(titleMargin)};
		}
		${gMemberDetailsSl} .bBlocksTeamMembersSeparator{
			margin: ${getSpaceCSS(sepMargin)};
		}
		${gMemberDetailsSl} .bBlocksTeamMembersBio{
			margin: ${getSpaceCSS(bioMargin)};
		}
		${gMemberSocialSl} .bBlocksTeamMembersIcon,
		${gMemberSocialSl} .memberSocialAdd{
			margin: ${getSpaceCSS(socialIconMargin)};
		}
		${gMemberSocialSl} .bBlocksTeamMembersIcon i,
		${gMemberSocialSl} .memberSocialAdd i{
			font-size: ${sanitizeCSSValue(socialSize)};
			width: ${sanitizeCSSValue(socialSize)};
		}

		${members.map((item, index) => {
			const { background, border, shadow, photoBorder, nameColor, titleColor, separator, bioColor, socialIconColors, iconStyle = {} } = item;

			const memberSl = `${mainSl} #${itemId}-${index}`;
			const memberDetailsSl = `${memberSl} .bBlocksTeamMembersDetails`;
			const memberSocialSl = `${memberDetailsSl} .bBlocksTeamMembersSocial`;

			return `
				${memberSl}{
					${getBackgroundCSS(background)}
					${getBorderCSS(border)}
					box-shadow: ${sanitizeCSSValue(getMultiShadowCSS(shadow?.shadow || (shadow?.color ? [shadow] : shadow)))};
				}
				${memberSl} .bBlocksTeamMembersPhoto{
					${getBorderCSS(photoBorder)}
				}
				${memberDetailsSl} .bBlocksTeamMembersName{
					color: ${sanitizeCSSValue(nameColor)};
				}
				${memberDetailsSl} .bBlocksTeamMembersTitle{
					color: ${sanitizeCSSValue(titleColor)};
				}
				${memberSl} .bBlocksTeamMembersSeparator{
					${getSeparatorCSS({ ...separator, height: separator?.height && sanitizeCSSValue(separator.height), style: separator?.style && sanitizeCSSValue(separator.style), color: separator?.color && sanitizeCSSValue(separator.color) })}
				}
				${memberDetailsSl} .bBlocksTeamMembersBio{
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