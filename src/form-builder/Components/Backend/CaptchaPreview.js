import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { loadScript, TURNSTILE_SRC } from '../../utils/captchaLoader';
import { RecaptchaNote } from '../Frontend/AuthFields';

// The site's public Turnstile key (Settings → Integration), fetched once per editor session for every form.
let keysRequest = null;

/**
 * Editor only: Cloudflare Turnstile as the visitors will see it, as a preview that cannot be ticked or focused,
 * loaded when the form comes into view. Its script runs inside the editor canvas, which holds the widget. A dashed
 * box stays in block previews (inserter, patterns), without a key, or when the widget cannot load.
 *
 * Google reCAPTCHA cannot run in the editor canvas, so its v2 checkbox is always a box, in the size and theme chosen
 * in the settings. Nothing is loaded from Google in the editor.
 */
const CaptchaPreview = ({ formSpam = {} }) => {
	const type = formSpam.captcha || 'none';
	const isPreviewMode = useSelect((select) => !!select('core/block-editor').getSettings().isPreviewMode, []);
	const [siteKey, setSiteKey] = useState('');
	const [failed, setFailed] = useState(false);
	const [inView, setInView] = useState(false);
	const boxRef = useRef(null);

	useEffect(() => {
		if ('turnstile' !== type) return;
		if (!keysRequest) keysRequest = apiFetch({ path: '/b-blocks/v1/form-integrations' }).catch(() => { keysRequest = null; return {}; });
		let gone = false;
		keysRequest.then((k) => { if (!gone) setSiteKey(k?.siteKeys?.turnstile || ''); });
		return () => { gone = true; };
	}, [type]);

	useEffect(() => { setFailed(false); }, [type]);

	const live = 'turnstile' === type && !isPreviewMode && '' !== siteKey && !failed;

	// Load only when the form comes into view.
	useEffect(() => {
		const box = boxRef.current;
		if (!live || !box) return;
		const win = box.ownerDocument.defaultView;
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
	}, [live]);

	// Cloudflare's script in the canvas, a fresh element for every render.
	useEffect(() => {
		const box = boxRef.current;
		if (!live || !inView || !box) return;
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
	}, [live, inView, siteKey]);

	// v3 has no checkbox: the "Protected by reCAPTCHA" note is shown by the form.
	if ('none' === type || 'recaptcha' === type) return null;

	if ('recaptcha_v2' === type) return <div className={`b-blocks-b-form-captcha is-placeholder is-recaptcha-v2 is-${'compact' === formSpam.size ? 'compact' : 'normal'}${'dark' === formSpam.theme ? ' is-dark' : ''}`}>
		<span>{__('Google reCAPTCHA checkbox appears here', 'b-blocks')}</span>
	</div>;

	if (!live) return <div className='b-blocks-b-form-captcha is-placeholder'>
		<span>
			{__('Cloudflare Turnstile check appears here', 'b-blocks')}
			{failed && <small className='b-blocks-b-form-captcha-failed'>{__('Preview could not load', 'b-blocks')}</small>}
		</span>
	</div>;

	return <div ref={boxRef} className='b-blocks-b-form-captcha b-blocks-b-form-captcha-preview is-turnstile' inert='' aria-hidden='true' />;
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