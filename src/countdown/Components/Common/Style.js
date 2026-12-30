import { gradient } from '../../../../../bpl-tools/utils/data';
import { getBackgroundCSS, getBorderCSS, getShadowCSS, getSpaceCSS, getTypoCSS } from '../../../../../bpl-tools/utils/getCSS';

import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { boxPosition, width, background, padding, shadow, alignment, boxBG, boxWidth, boxHeight, boxSpace, boxBorder, boxShadow, digitTypo, digitColor, labelTypo, labelColor, isDaysSingleStyle = false, daysBG = { type: 'gradient',  gradient }, daysDigitColor = '#fff', daysLabelColor = '#fff', isHoursSingleStyle = false, hoursBG = { type: 'gradient',  gradient }, hoursDigitColor = '#fff', hoursLabelColor = '#fff', isMinutesSingleStyle = false, minutesBG = { type: 'gradient',  gradient }, minutesDigitColor = '#fff', minutesLabelColor = '#fff', isSecondsSingleStyle = false, secondsBG = { type: 'gradient',  gradient }, secondsDigitColor = '#fff', secondsLabelColor = '#fff', sepType, sepSize, sepColor } = attributes;

	const mainSl = `#${id}`;
	const itemsSl = `${mainSl} .bBlocksCountdownItems`;
	const itemSl = `${itemsSl} .bBlocksCountdownItem`;
	const timeSl = `${mainSl} .${prefix}`;

	const singleStyle = (condition, className, bg, digit, label) => condition ? `${itemsSl} .${className}{
		${getBackgroundCSS(bg)}
	}
	${itemsSl} .${className} .bBlocksCountdownDigit{
		color: ${sanitizeCSSValue(digit)};
	}
	${itemsSl} .${className} .bBlocksCountdownLabel{
		color: ${sanitizeCSSValue(label)};
	}`: '';

	return <style dangerouslySetInnerHTML={{
		__html: `
		${getTypoCSS('', digitTypo)?.googleFontLink}
		${getTypoCSS('', labelTypo)?.googleFontLink}
		${getTypoCSS(`${itemSl} .bBlocksCountdownDigit`, digitTypo)?.styles}
		${getTypoCSS(`${itemSl} .bBlocksCountdownLabel`, labelTypo)?.styles}

		${mainSl}{
			align-items: ${sanitizeCSSValue(alignment)};
			justify-content: ${sanitizeCSSValue(alignment)};
		}
		${timeSl}{
			flex-direction: row;
			justify-content: center;
			width: ${sanitizeCSSValue(['0px', '0%', '0em'].includes(width) ? 'auto' : width)};
			${getBackgroundCSS(background)}
			padding: ${getSpaceCSS(padding)};
			box-shadow: ${sanitizeCSSValue(getShadowCSS(shadow))};
		}
		${itemsSl}{
			justify-content: ${sanitizeCSSValue(boxPosition)};
			gap: ${sanitizeCSSValue(boxSpace)};
			margin: 0
		}
		${itemSl}{
			${getBackgroundCSS(boxBG)}
			width: ${sanitizeCSSValue(boxWidth)};
			height: ${sanitizeCSSValue(boxHeight)};
			${getBorderCSS(boxBorder)}
			box-shadow: ${sanitizeCSSValue(getShadowCSS(boxShadow))};
		}
		${itemSl} .bBlocksCountdownDigit{
			color: ${sanitizeCSSValue(digitColor)};
		}
		${itemSl} .bBlocksCountdownLabel{
			color: ${sanitizeCSSValue(labelColor)};
		}
		${singleStyle(isDaysSingleStyle, 'bBlocksCountdownDays', daysBG, daysDigitColor, daysLabelColor)}
		${singleStyle(isHoursSingleStyle, 'bBlocksCountdownHours', hoursBG, hoursDigitColor, hoursLabelColor)}
		${singleStyle(isMinutesSingleStyle, 'bBlocksCountdownMinutes', minutesBG, minutesDigitColor, minutesLabelColor)}
		${singleStyle(isSecondsSingleStyle, 'bBlocksCountdownSeconds', secondsBG, secondsDigitColor, secondsLabelColor)}

		${itemsSl} .bBlocksCountdownSeparator::before{
			content: '${sanitizeCSSValue(sepType)}';
			font-size: ${sanitizeCSSValue(sepSize)}px;
			color: ${sanitizeCSSValue(sepColor)};
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;