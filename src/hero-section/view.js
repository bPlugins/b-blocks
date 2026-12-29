import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import HeroSection from './Components/Frontend/HeroSection';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const heroEls = document.querySelectorAll('.wp-block-b-blocks-hero-section[data-attributes]');

	heroEls.forEach((heroEl) => {
		const attributes = JSON.parse(heroEl.dataset.attributes);

		createRoot(heroEl).render(<>
			<Style attributes={attributes} id={heroEl.id} />

			<HeroSection attributes={attributes} id={heroEl.id} />
		</>);

		heroEl?.removeAttribute('data-attributes');
	});
});
