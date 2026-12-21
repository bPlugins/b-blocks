import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { loadScript, TURNSTILE_SRC } from '../../utils/captchaLoader';
import { RecaptchaNote } from '../Frontend/AuthFields';

// The site's public captcha keys (Settings → Integration), fetched once per editor session for every form.
let keysRequest = null;

/**
 * Editor only: the real captcha widget the visitors will see (Turnstile, reCAPTCHA v2 checkbox, reCAPTCHA v3
 * badge), as a preview that cannot be ticked or focused, loaded when the form comes into view. The dashed
 * placeholder stays in block previews (inserter, patterns), without keys, or when the widget cannot load.
 *
 * Cloudflare's script runs inside the editor canvas, which holds the widget. Google's cannot: the canvas is a
 * blob: document, so Google answers "Invalid domain for site key", and a widget drawn into the canvas by
 * Google's script in the editor page falls back to an error after ~30 seconds. Google's widget is therefore
 * shown in a small frame with the site's own address (Integrations.php captcha_preview()), as on the page.
 */
const CaptchaPreview = ({ formSpam = {} }) => {
	const type = formSpam.captcha || 'none';
	const theme = 'dark' === formSpam.theme ? 'dark' : 'light';
	const size = 'compact' === formSpam.size ? 'compact' : 'normal';
	const isPreviewMode = useSelect((select) => !!select('core/block-editor').getSettings().isPreviewMode, []);
	const [keys, setKeys] = useState(null);
	const [failed, setFailed] = useState(false);
	const [inView, setInView] = useState(false);
	const [narrow, setNarrow] = useState(false);
	const boxRef = useRef(null);
	const frameRef = useRef(null);

	useEffect(() => {
		if (!keysRequest) keysRequest = apiFetch({ path: '/b-blocks/v1/form-integrations' }).catch(() => { keysRequest = null; return {}; });
		let gone = false;
		keysRequest.then((k) => { if (!gone) setKeys(k || {}); });
		return () => { gone = true; };
	}, []);

	useEffect(() => { setFailed(false); }, [type]);

	const siteKey = keys?.siteKeys?.[type] || '';
	const live = 'none' !== type && !isPreviewMode && '' !== siteKey && !failed;
	const google = 'recaptcha' === type || 'recaptcha_v2' === type;

	// Load only when the form comes into view; note whether the form is narrower than the 304px checkbox.
	useEffect(() => {
		const box = boxRef.current;
		if (!live || !box) return;
		const win = box.ownerDocument.defaultView;
		setNarrow(box.offsetWidth > 0 && box.offsetWidth < 304);
		if (!('IntersectionObserver' in win)) {
			setInView(true);
			return;
		}
		const observer = new win.IntersectionObserver((entries) => {
			if (!entries.some((e) => e.isIntersecting)) return;
			observer.disconnect();
			setInView(true);
		}, { rootMargin: '200px' });
		observer.observe(box);
		return () => observer.disconnect();
	}, [live, type]);

	// Turnstile: Cloudflare's script in the canvas, a fresh element for every render.
	useEffect(() => {
		const box = boxRef.current;
		if (!live || !inView || 'turnstile' !== type || !box) return;
		const doc = box.ownerDocument;
		const win = doc.defaultView;
		const holder = doc.createElement('div');
		box.appendChild(holder);
		let gone = false;
		let id = null;
		const ready = loadScript(TURNSTILE_SRC, doc).then(() => {
			if (!gone) id = win.turnstile.render(holder, { sitekey: siteKey, action: 'bblocks_form' });
		});
		Promise.race([ready.then(() => true), new Promise((resolve) => win.setTimeout(() => resolve(false), 10000))])
			.then((ok) => { if (!ok && !gone) setFailed(true); }, () => { if (!gone) setFailed(true); });
		return () => {
			gone = true;
			if (null !== id && win.turnstile) win.turnstile.remove(id);
			holder.remove();
		};
	}, [live, inView, type, siteKey]);

	// Google: the preview frame says "ok" once the widget is drawn, or "failed" when Google's script is blocked.
	useEffect(() => {
		const box = boxRef.current;
		if (!live || !inView || !google || !box) return;
		const win = box.ownerDocument.defaultView;
		let answered = false;
		const onMessage = (e) => {
			if (!frameRef.current || e.source !== frameRef.current.contentWindow || !e.data?.bbCaptchaPreview) return;
			answered = true;
			if ('failed' === e.data.bbCaptchaPreview) setFailed(true);
		};
		win.addEventListener('message', onMessage);
		const timer = win.setTimeout(() => { if (!answered) setFailed(true); }, 10000);
		return () => {
			win.removeEventListener('message', onMessage);
			win.clearTimeout(timer);
		};
	}, [live, inView, google, theme, size, narrow]);

	if ('none' === type) return null;

	if (!live) {
		if ('recaptcha' === type) return null; // v3: the "Protected by reCAPTCHA" note is shown by the form
		return <div className={`b-blocks-b-form-captcha is-placeholder${'recaptcha_v2' === type ? ` is-${size}` : ''}`}>
			<span>
				{'turnstile' === type ? __('Cloudflare Turnstile check appears here', 'b-blocks') : __('Google reCAPTCHA checkbox appears here', 'b-blocks')}
				{failed && <small className='b-blocks-b-form-captcha-failed'>{__('Preview could not load', 'b-blocks')}</small>}
			</span>
		</div>;
	}

	const widgetSize = 'compact' === size || narrow ? 'compact' : 'normal';
	const frameSize = 'recaptcha' === type ? [256, 60] : ('compact' === widgetSize ? [164, 144] : [304, 78]);
	const frameUrl = google && keys.captchaPreviewUrl ? `${keys.captchaPreviewUrl}&type=${type}&theme=${theme}&size=${widgetSize}` : '';

	return <div ref={boxRef} className={`b-blocks-b-form-captcha b-blocks-b-form-captcha-preview is-${type.replace('_', '-')}`} inert='' aria-hidden='true'>
		{google && inView && frameUrl && <iframe
			key={frameUrl}
			ref={frameRef}
			src={frameUrl}
			title={__('Captcha preview', 'b-blocks')}
			width={frameSize[0]}
			height={frameSize[1]}
			tabIndex={-1}
			style={{ border: 0, display: 'block', maxWidth: '100%' }}
		/>}
	</div>;
};
export default CaptchaPreview;

/**
 * Editor only, Login and Register forms: the same captcha preview where the page shows the captcha, inside the
 * form before the button (in a `.b-blocks-b-form-auth` slot, as AuthFields.js does on the page). BForm is not
 * changed: the slot is added next to its button. No slot without a captcha, so those forms look as before.
 */
export const AuthCaptchaPreview = ({ formSpam = {}, formType = '' }) => {
	const type = formSpam.captcha || 'none';
	const markerRef = useRef(null);
	const [slot, setSlot] = useState(null);

	useEffect(() => {
		if ('none' === type) return;
		const form = markerRef.current?.closest('[data-block]')?.querySelector('form.b-blocks-b-form-container');
		const button = form?.querySelector(':scope > .b-blocks-form-button-wrapper');
		if (!button) return;
		const node = form.ownerDocument.createElement('div');
		node.className = 'b-blocks-b-form-auth';
		form.insertBefore(node, button);
		setSlot(node);
		return () => {
			node.remove();
			setSlot(null);
		};
	}, [type, formType]);

	if ('none' === type) return null;

	return <>
		<span ref={markerRef} hidden />
		{slot && createPortal(<>
			<CaptchaPreview formSpam={formSpam} />
			{'recaptcha' === type && <RecaptchaNote />}
		</>, slot)}
	</>;
};