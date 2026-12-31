import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import { prefix } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const servicesEls = document.querySelectorAll('.wp-block-b-blocks-services[data-attributes]');
	servicesEls.forEach(servicesEl => {
		try {
			const attributes = JSON.parse(servicesEl.dataset.attributes);

			const styleSl = servicesEl.querySelector(`:scope > .${prefix}Style`);
			if (!styleSl) return;

			createRoot(styleSl).render(<Style attributes={attributes} id={servicesEl.id} />);

			servicesEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});