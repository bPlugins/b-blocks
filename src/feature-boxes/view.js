import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import FeatureBoxes from './Components/Frontend/FeatureBoxes';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const featureBoxesEls = document.querySelectorAll('.wp-block-b-blocks-feature-boxes');

	featureBoxesEls.forEach(featureBoxesEl => {
		try {
			// A page cached before 2.2.0 has the whole block in its HTML and no settings here: it stays as it is.
			if (!featureBoxesEl.dataset.attributes) return;

			const attributes = JSON.parse(featureBoxesEl.dataset.attributes);

			// The items' ids (#feature-0…): a page can hold several of these blocks, so the short ids are only for the first one, on a site that had them before 2.2.1.
			const itemId = true === window.bBlocksOldClassNames && featureBoxesEl === featureBoxesEls[0] ? 'feature' : `${featureBoxesEl.id}-feature`;

			createRoot(featureBoxesEl).render(<>
				<Style attributes={attributes} id={featureBoxesEl.id} itemId={itemId} />

				<FeatureBoxes attributes={attributes} itemId={itemId} />
			</>);

			featureBoxesEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});