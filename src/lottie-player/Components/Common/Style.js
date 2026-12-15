import { prefix } from '../../utils/data';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
	const { playerAlign, link, width, controlsHeight, controlsBG, controlsIconColor, controlsIconHoverColor, controlsIconActiveColor, controlsTrackColor, controlsThumbColor, isSeeker = true } = attributes;

	const lottiePlayerSl = `#${id} .${prefix}`;

	return <style dangerouslySetInnerHTML={{
		__html: `
		${lottiePlayerSl}{
			text-align: ${sanitizeCSSValue(playerAlign)};
		}
		${lottiePlayerSl} dotlottie-player{
			width: ${sanitizeCSSValue(width)};
			cursor: ${sanitizeCSSValue(link ? 'pointer' : 'auto')};
			--lottie-player-toolbar-height: ${sanitizeCSSValue(controlsHeight)};
			--lottie-player-toolbar-background-color: ${sanitizeCSSValue(controlsBG)};
			--lottie-player-toolbar-icon-color: ${sanitizeCSSValue(controlsIconColor)};
			--lottie-player-toolbar-icon-hover-color: ${sanitizeCSSValue(controlsIconHoverColor)};
			--lottie-player-toolbar-icon-active-color: ${sanitizeCSSValue(controlsIconActiveColor)};
			--lottie-player-seeker-track-color: ${sanitizeCSSValue(controlsTrackColor)};
			--lottie-player-seeker-thumb-color: ${sanitizeCSSValue(controlsThumbColor)};
			${isSeeker ? '' : '--lottie-player-seeker-display: none;'}
		}
		`.replace(/\s+/g, ' ')
	}} />
}
export default Style;