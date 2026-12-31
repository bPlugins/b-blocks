import { createRoot } from 'react-dom/client';
import './style.scss';
import Style from './Components/Common/Style';
import Frontend from './Components/Frontend/Frontend';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const videoEls = document.querySelectorAll('.wp-block-b-blocks-whatsapp-chat[data-attributes]');
	videoEls.forEach(videoEl => {
		try {
			const attributes = JSON.parse(videoEl.dataset.attributes);

			createRoot(videoEl).render(<>
				<Style attributes={attributes} id={videoEl.id} />

				<Frontend attributes={attributes} />
			</>);

			videoEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});

