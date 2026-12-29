import style from './Components/Common/Style';
import './style.scss';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const navigationEls = document.querySelectorAll('.wp-block-b-blocks-navigation[data-attributes]');
	navigationEls.forEach((navigationEl) => {
		const attributes = JSON.parse(navigationEl.dataset.attributes);

		const styleEl = document.createElement('style');
		styleEl.innerHTML = style(attributes, navigationEl.id);
		navigationEl.prepend(styleEl);

		navigationEl?.removeAttribute('data-attributes');
	});
});
