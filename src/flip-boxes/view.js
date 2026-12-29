import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import FlipBoxes from './Components/Common/FlipBoxes';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const flipBoxesEls = document.querySelectorAll('.wp-block-b-blocks-flip-boxes[data-attributes]');
	flipBoxesEls.forEach(flipBoxesEl => {
		const attributes = JSON.parse(flipBoxesEl.dataset.attributes);

		// The items' ids (#flipBox-0…): a page can hold several of these blocks, so only the first one keeps the short ids.
		const itemId = flipBoxesEl === flipBoxesEls[0] ? 'flipBox' : `${flipBoxesEl.id}-flipBox`;

		createRoot(flipBoxesEl).render(<>
			<Style attributes={attributes} id={flipBoxesEl.id} itemId={itemId} />

			<FlipBoxes attributes={attributes} itemId={itemId} />
		</>);

		flipBoxesEl?.removeAttribute('data-attributes');
	});
});