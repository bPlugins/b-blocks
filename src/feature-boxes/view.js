import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import FeatureBoxes from './Components/Frontend/FeatureBoxes';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const featureBoxesEls = document.querySelectorAll('.wp-block-b-blocks-feature-boxes');

	featureBoxesEls.forEach(featureBoxesEl => {
		const attributes = JSON.parse(featureBoxesEl.dataset.attributes);

		createRoot(featureBoxesEl).render(<>
			<Style attributes={attributes} id={featureBoxesEl.id} />

			<FeatureBoxes attributes={attributes} />
		</>);

		featureBoxesEl?.removeAttribute('data-attributes');
	});
});