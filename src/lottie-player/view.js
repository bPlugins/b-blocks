import '../utils/i18nFallback';
import { createRoot } from 'react-dom/client';

import { sanitizeURL } from '../../../bpl-tools/utils/common';

import './style.scss';
import Style from './Components/Common/Style';
import DotLottiePlayer from './Components/Common/DotLottiePlayer';
import { prefix } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const playerEls = document.querySelectorAll('.wp-block-b-blocks-lottie-player[data-attributes]');
	playerEls.forEach(playerEl => {
		try {
			const attributes = JSON.parse(playerEl.dataset.attributes);

			createRoot(playerEl).render(<>
				<Style attributes={attributes} id={playerEl.id} />

				<RenderLottiePlayer attributes={attributes} />
			</>);

			playerEl?.removeAttribute('data-attributes')
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});

const RenderLottiePlayer = ({ attributes }) => {
	const { link, isLinkInNewTab = false } = attributes;

	return <div className={prefix}>
		{link ?
			<a href={sanitizeURL(link)} target={isLinkInNewTab ? '_blank' : '_self'} rel='noreferrer'>
				<DotLottiePlayer attributes={attributes} />
			</a> :
			<DotLottiePlayer attributes={attributes} />}
	</div>
}