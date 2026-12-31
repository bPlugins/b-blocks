import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Rating from './Components/Common/Rating';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const ratingEls = document.querySelectorAll('.wp-block-b-blocks-star-rating[data-attributes]');
	ratingEls.forEach((ratingEl) => {
		try {
			const attributes = JSON.parse(ratingEl.dataset.attributes);

			createRoot(ratingEl).render(<>
				<Style attributes={attributes} id={ratingEl.id} />

				<Rating attributes={attributes} />
			</>);

			ratingEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});