import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import FlipBoxes from './Components/Common/FlipBoxes';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const flipBoxesEls = document.querySelectorAll('.wp-block-b-blocks-flip-boxes');
	flipBoxesEls.forEach(flipBoxesEl => {
		const attributes = JSON.parse(flipBoxesEl.dataset.attributes);

		createRoot(flipBoxesEl).render(<>
			<Style attributes={attributes} id={flipBoxesEl.id} />

			<FlipBoxes attributes={attributes} />
		</>);

		flipBoxesEl?.removeAttribute('data-attributes');
	});
});