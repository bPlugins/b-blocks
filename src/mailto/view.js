import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Mailto from './Components/Frontend/Mailto';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const mailtoEls = document.querySelectorAll('.wp-block-b-blocks-mailto');
	mailtoEls.forEach(mailtoEl => {
		try {
			// A page cached before 2.2.0 has the whole block in its HTML and no settings here: it stays as it is.
			if (!mailtoEl.dataset.attributes) return;

			const attributes = JSON.parse(mailtoEl.dataset.attributes);
			createRoot(mailtoEl).render(<>
				<Style attributes={attributes} id={mailtoEl.id} />
				<Mailto attributes={attributes} />
			</>);
			mailtoEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});
