import { useRef } from 'react';
import { createRoot } from 'react-dom/client';

import { sanitizeURL } from '../../../bpl-tools/utils/common';

import './style.scss';
import Style from './Components/Common/Style';
import DotLottiePlayer from './Components/Common/DotLottiePlayer';
import { prefix } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const playerEls = document.querySelectorAll('.wp-block-b-blocks-lottie-player');
	playerEls.forEach(playerEl => {
		const attributes = JSON.parse(playerEl.dataset.attributes);

		createRoot(playerEl).render(<>
			<Style attributes={attributes} id={playerEl.id} />

			<RenderLottiePlayer attributes={attributes} />
		</>);

		playerEl?.removeAttribute('data-attributes')
	});
});

const RenderLottiePlayer = ({ attributes }) => {
	const { link, isLinkInNewTab = false } = attributes;

	const lottieEl = useRef(null);

	return <div className={prefix}>
		{link ?
			<a href={sanitizeURL(link)} target={isLinkInNewTab ? '_blank' : '_self'} rel='noreferrer'>
				<DotLottiePlayer ref={lottieEl} attributes={attributes} />
			</a> :
			<DotLottiePlayer ref={lottieEl} attributes={attributes} />}
	</div>
}