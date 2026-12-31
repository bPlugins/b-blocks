import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import AudioPlayer from './Components/Frontend/AudioPlayer';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

const initAudioPlayers = () => {
	const els = document.querySelectorAll('.wp-block-b-blocks-audio-player');

	els.forEach((el) => {
		try {
			if (!el.dataset.attributes) return;

			const attributes = JSON.parse(el.dataset.attributes);

			createRoot(el).render(<>
				<Style attributes={attributes} id={el.id} />

				<AudioPlayer attributes={attributes} />
			</>);

			el?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
};

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initAudioPlayers);
} else {
	initAudioPlayers();
}