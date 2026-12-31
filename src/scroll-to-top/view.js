import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import ScrollToTop from './Components/Common/ScrollToTop';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const scrollToTops = document.querySelectorAll('.wp-block-b-blocks-scroll-to-top[data-attributes]');
	scrollToTops.forEach(scrollToTop => {
		try {
			const attributes = JSON.parse(scrollToTop.dataset.attributes);

			createRoot(scrollToTop).render(<>
				<Style attributes={attributes} id={scrollToTop.id} />

				<ScrollToTop attributes={attributes} />
			</>);

			scrollToTop?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});