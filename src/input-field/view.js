import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import InputField from './Components/Common/InputField';
import { safeJsonParse } from './utils/functions';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

// Runs at once when the page is already loaded (scripts delayed or added late), else on DOMContentLoaded.
const renderInputFields = () => {
	const inputFieldEls = document.querySelectorAll('.wp-block-b-blocks-input-field[data-attributes]');
	inputFieldEls.forEach(inputFieldEl => {
		let attributes = safeJsonParse(inputFieldEl.dataset.attributes)
		if (attributes) {
			createRoot(inputFieldEl).render(<>
				<Style attributes={attributes} id={inputFieldEl.id} />
				<InputField attributes={attributes} />
			</>);

			inputFieldEl.removeAttribute('data-attributes');
		}
	});
};

if ('loading' === document.readyState) {
	document.addEventListener('DOMContentLoaded', renderInputFields);
} else {
	renderInputFields();
}
