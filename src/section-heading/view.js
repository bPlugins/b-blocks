import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import SectionHeading from './Components/Frontend/SectionHeading';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const sectionHeadingEls = document.querySelectorAll('.wp-block-b-blocks-section-heading');
	sectionHeadingEls.forEach(sectionHeadingEl => {
		// A page cached before 2.2.0 has the whole block in its HTML and no settings here: it stays as it is.
		if (!sectionHeadingEl.dataset.attributes) return;

		const attributes = JSON.parse(sectionHeadingEl.dataset.attributes);
		createRoot(sectionHeadingEl).render(<>
			<Style attributes={attributes} id={sectionHeadingEl.id} />
			<SectionHeading attributes={attributes} />
		</>);
		sectionHeadingEl?.removeAttribute('data-attributes');
	});
});
