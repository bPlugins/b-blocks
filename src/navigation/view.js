import style from './Components/Common/Style';
import './style.scss';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const navigationEls = document.querySelectorAll('.wp-block-b-blocks-navigation[data-attributes]');
	navigationEls.forEach((navigationEl) => {
		try {
			const attributes = JSON.parse(navigationEl.dataset.attributes);

			const styleEl = document.createElement('style');
			styleEl.innerHTML = style(attributes, navigationEl.id);
			navigationEl.prepend(styleEl);

			navigationEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});
