import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import AlertBox from './Components/Common/AlertBox';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const alertEls = document.querySelectorAll('.wp-block-b-blocks-alert[data-attributes]');
	alertEls.forEach(alertEl => {
		const attributes = JSON.parse(alertEl.dataset.attributes);

		createRoot(alertEl).render(<>
			<Style attributes={attributes} id={alertEl.id} />

			<AlertBox attributes={attributes} alertEl={alertEl} />
		</>);

		alertEl?.removeAttribute('data-attributes');
	});
});