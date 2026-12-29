import { createRoot } from 'react-dom/client';
import './style.scss';
import Style from './Components/Common/Style';
import Frontend from './Components/Frontend/Frontend';
import { registerCaptcha } from './utils/captchaLoader';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

// Runs at once when the page is already loaded (scripts delayed or added late), else on DOMContentLoaded.
// [data-attributes] is removed once a form is rendered, so a form is never rendered twice.
const renderForms = () => {
	document.querySelectorAll('.wp-block-b-blocks-form-builder[data-attributes]').forEach(bFormEl => {
		let attributes = {};
		try {
			const raw = bFormEl.dataset.attributes;
			if (raw && raw !== 'undefined' && raw !== '') {
				attributes = JSON.parse(raw);
			}
		} catch (e) {
			// eslint-disable-next-line no-console
			console.warn('B Form: Invalid attributes JSON', e);
		}

		// div#bFormPhpGetContent: a page that a cache saved before 2.2.0.
		const templateEl = bFormEl.querySelector('div.bBlocksFormContent, div#bFormPhpGetContent');
		if (!templateEl) return;

		// Contact & Lead forms only: where the form is shown, REST address, nonce for logged-in visitors.
		let lead = {};
		try {
			lead = bFormEl.dataset.lead ? JSON.parse(bFormEl.dataset.lead) : {};
		} catch (e) {
			lead = {};
		}
		bFormEl.removeAttribute('data-lead');

		// Login & Register forms with a Security option on: token address, captcha site key (render.php).
		let auth = null;
		try {
			auth = bFormEl.dataset.auth ? JSON.parse(bFormEl.dataset.auth) : null;
		} catch (e) {
			auth = null;
		}
		bFormEl.removeAttribute('data-auth');
		// Every form's captcha is known before any form loads Google's script (one copy per page).
		registerCaptcha(lead.captcha);
		registerCaptcha(auth?.captcha);

		// bFormEl.innerHTML = '';
		createRoot(bFormEl).render(
			<>
				<Style attributes={attributes} id={bFormEl.id} />
				<Frontend attributes={attributes} templateContent={templateEl} lead={lead} auth={auth} />
			</>
		);
		if (bFormEl.hasAttribute('data-attributes')) {
			bFormEl.removeAttribute('data-attributes');
		}

	});
};

if ('loading' === document.readyState) {
	document.addEventListener('DOMContentLoaded', renderForms);
} else {
	renderForms();
}
