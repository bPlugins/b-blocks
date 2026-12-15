import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import InfoBox from './Components/Frontend/InfoBox';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const infoBoxEls = document.querySelectorAll('.wp-block-b-blocks-info-box');

	infoBoxEls.forEach(infoBoxEl => {
		const attributes = JSON.parse(infoBoxEl.dataset.attributes);

		createRoot(infoBoxEl).render(<>
			<Style attributes={attributes} id={infoBoxEl.id} />

			<InfoBox attributes={attributes} />
		</>);

		infoBoxEl?.removeAttribute('data-attributes');
	});
});