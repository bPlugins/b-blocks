import { getBoxCSS, getMultiShadowCSS, getTypoCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';

import { getArrFromNum } from '../../utils/functions';
import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { rating, gap, alignment, margin, textTypo, textColor, textShadow, iconColor = '#f0ad4e', iconSize = '20px', unmarkedColor = '#ccd6df' } = attributes;

	const ratingSl = `#${id} .${prefix}`;
	const starSl = `${ratingSl} .stars .star`;
	const intAndDec = (rating + '').split('.');
	const ratingInt = parseInt(intAndDec[0]);
	const ratingDec = parseInt(intAndDec[1] || 0);

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS(``, textTypo)?.googleFontLink}
		${getTypoCSS(`${ratingSl} .ratingPrefix`, textTypo)?.styles}

		${ratingSl} {
			justify-content: ${sanitizeCSSValue(alignment)};
			gap: ${sanitizeCSSValue(gap)};
			color: ${sanitizeCSSValue(textColor)};
			${isValidCSS('margin', getBoxCSS(margin))}
		}

		${ratingSl} .ratingPrefix{
			text-shadow: ${sanitizeCSSValue(getMultiShadowCSS(textShadow, 'text'))}
		}

		${ratingSl} .stars{
			${isValidCSS('gap', gap)}
		}

		${starSl}>.starFill>svg{
			${isValidCSS('fill', iconColor)}
			${isValidCSS('width', iconSize)}
			${isValidCSS('height', iconSize)}
		}

		${starSl}>svg{
			${isValidCSS('fill', unmarkedColor)}
			${isValidCSS('width', iconSize)}
			${isValidCSS('height', iconSize)}
		}

		${starSl}{
			${isValidCSS('width', iconSize)}
			${isValidCSS('height', iconSize)}
		}

		${getArrFromNum(ratingInt).map((index) => `${starSl}:nth-child(${index}) .starFill`).join(', ')}{
			width: 100%;
		}

		${starSl}:nth-child(${ratingInt + 1}) .starFill{
			width: ${sanitizeCSSValue((() => {
				switch (ratingDec) {
					case 1:
						return 25;
					case 2:
						return 30;
					case 3:
						return 35;
					case 4:
						return 42.5;
					case 5:
						return 50;
					case 6:
						return 57.5;
					case 7:
						return 65;
					case 8:
						return 70;
					case 9:
						return 75;
					default:
						return 0
				}
			})())}%;
		}
	`}}
	/>
}
export default Style;