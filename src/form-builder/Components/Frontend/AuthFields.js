import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { sanitizeURL } from '../../../../../bpl-tools/utils/common';
import { loadScript, loadRecaptcha, TURNSTILE_SRC } from '../../utils/captchaLoader';

// Texts shown in the browser, translated by PHP (RegisterBlocks.php formText(), printed as
// window.bBlocksFormText on the page and in the editor): no @wordpress/i18n here. English is the fallback.
const text = {
	recaptcha: 'Protected by reCAPTCHA',
	privacy: 'Privacy',
	terms: 'Terms',
	leaveEmpty: 'Leave this field empty',
	...(window.bBlocksFormText || {})
};

// reCAPTCHA v3 has no checkbox: this line (Google asks for it) shows visitors the form is protected.
export const RecaptchaNote = () => <p className='b-blocks-b-form-captcha-note'>
	{text.recaptcha}
	{' · '}<a href='https://policies.google.com/privacy' target='_blank' rel='noopener noreferrer'>{text.privacy}</a>
	{' · '}<a href='https://policies.google.com/terms' target='_blank' rel='noopener noreferrer'>{text.terms}</a>
</p>;
const TOKEN_MAX_AGE = 100 * 60 * 1000; // the server accepts 2 hours; renew a little earlier

/**
 * Login & Register forms: the spam-protection inputs of the Security panel (AuthGuard.php checks
 * them) and the Login form's "Forgot password?" link (AuthOptions.php). They are placed inside the <form>, before the button, so BForm sends them with the other
 * fields (it posts the form's FormData) without any change to BForm. Rendered only when render.php
 * printed data-auth, i.e. when the honeypot, the time check or a captcha is on.
 */
const AuthFields = ({ auth, formId, wrapperRef }) => {
	const { honeypot = false, tokenUrl = '', captcha = {}, forgot = null } = auth;
	const captchaType = captcha.siteKey ? captcha.type : 'none';
	const [slot, setSlot] = useState(null);
	const [token, setToken] = useState('');
	const recaptchaInputRef = useRef(null);
	const tokenAt = useRef(0);
	const widgetElRef = useRef(null);
	const widgetIdRef = useRef(null);
	// reCAPTCHA v2: the checkbox widget. Google adds its own g-recaptcha-response field inside it (in the form),
	// so BForm sends the answer with the other fields.
	const v2ElRef = useRef(null);
	const v2IdRef = useRef(null);

	// A place inside the form, right before the button wrapper.
	useEffect(() => {
		const form = wrapperRef.current?.closest('form');
		if (!form) return;
		const node = document.createElement('div');
		node.className = 'b-blocks-b-form-auth';
		form.insertBefore(node, form.querySelector(':scope > .b-blocks-form-button-wrapper'));
		setSlot(node);
		return () => node.remove();
	}, []);

	// Time check: a signed token fetched when the page opens (the server refuses a form sent sooner than
	// 3 seconds after it, or with an old one), renewed on the next interaction when it gets old.
	const fetchToken = () => {
		if (!tokenUrl) return;
		const url = new URL(tokenUrl, window.location.href);
		url.searchParams.set('formId', formId);
		fetch(url.toString(), { credentials: 'same-origin', cache: 'no-store' })
			.then((res) => res.json())
			.then((json) => { if (json?.token) { tokenAt.current = Date.now(); setToken(json.token); } })
			.catch(() => {});
	};
	useEffect(() => { fetchToken(); }, []);

	// On the first interaction: renew an old time-check token, and load Google's script early (reCAPTCHA).
	useEffect(() => {
		const form = slot?.closest('form');
		if (!form) return;
		const onInteract = () => {
			if (tokenUrl && Date.now() - tokenAt.current > TOKEN_MAX_AGE) fetchToken();
			if ('recaptcha' === captchaType) loadRecaptcha().catch(() => {});
		};
		form.addEventListener('focusin', onInteract);
		form.addEventListener('pointerdown', onInteract);
		return () => {
			form.removeEventListener('focusin', onInteract);
			form.removeEventListener('pointerdown', onInteract);
		};
	}, [slot, captchaType]);

	// reCAPTCHA: Google's script (v3 badge, v2 checkbox) loads when the form comes into view, not only on the first click.
	useEffect(() => {
		const form = slot?.closest('form');
		if (!form || !['recaptcha', 'recaptcha_v2'].includes(captchaType)) return;
		let gone = false;
		const load = () => loadRecaptcha().then(() => {
			if ('recaptcha_v2' !== captchaType || gone || !v2ElRef.current || null !== v2IdRef.current) return;
			v2IdRef.current = window.grecaptcha.render(v2ElRef.current, {
				sitekey: captcha.siteKey,
				theme: captcha.theme || 'light',
				// The normal checkbox is 304px wide: in a narrower form (phones, sidebars) the compact one is used.
				size: 'compact' === captcha.size || v2ElRef.current.offsetWidth < 304 ? 'compact' : 'normal'
			});
		}).catch(() => {});
		if (!('IntersectionObserver' in window)) {
			load();
			return () => { gone = true; };
		}
		const observer = new IntersectionObserver((entries) => {
			if (!entries.some((e) => e.isIntersecting)) return;
			observer.disconnect();
			load();
		}, { rootMargin: '200px' });
		observer.observe(form);
		return () => {
			gone = true;
			observer.disconnect();
		};
	}, [slot, captchaType]);

	// reCAPTCHA v3: a token is good once and for 2 minutes, so each submit gets a fresh one. The submit is
	// held on the form itself (before it reaches BForm, which React listens to further up), the token is put
	// in the hidden input, and the same submit is then let through to BForm unchanged.
	useEffect(() => {
		const form = slot?.closest('form');
		if (!form || 'recaptcha' !== captchaType) return;
		let letThrough = false;
		const onSubmit = (e) => {
			if (letThrough) {
				letThrough = false;
				return;
			}
			e.preventDefault();
			e.stopPropagation();
			// If Google's script is blocked or never answers, the submit goes on without a token after 10 seconds
			// and the server's captcha message is shown, instead of the button waiting forever.
			Promise.race([
				loadRecaptcha().then(() => window.grecaptcha.execute(captcha.siteKey, { action: 'bblocks_auth' })),
				new Promise((resolve) => setTimeout(() => resolve(''), 10000))
			])
				.catch(() => '')
				.then((recaptchaToken) => {
					if (recaptchaInputRef.current) recaptchaInputRef.current.value = recaptchaToken || '';
					letThrough = true;
					if (form.requestSubmit) {
						form.requestSubmit();
					} else {
						form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
					}
				});
		};
		form.addEventListener('submit', onSubmit);
		return () => form.removeEventListener('submit', onSubmit);
	}, [slot, captchaType]);

	// Turnstile: the widget adds its own cf-turnstile-response input inside the form.
	useEffect(() => {
		if (!slot || 'turnstile' !== captchaType) return;
		let gone = false;
		loadScript(TURNSTILE_SRC).then(() => {
			if (gone || !widgetElRef.current || !window.turnstile) return;
			widgetIdRef.current = window.turnstile.render(widgetElRef.current, { sitekey: captcha.siteKey, action: 'bblocks_auth' });
		}).catch(() => {});
		return () => {
			gone = true;
			if (null !== widgetIdRef.current && window.turnstile) window.turnstile.remove(widgetIdRef.current);
		};
	}, [slot, captchaType]);

	// A Turnstile or reCAPTCHA v2 answer works once: after every reply to this form's Login/Register request
	// (BForm.js fires bblocks-form-answer on the form), get a fresh Turnstile answer or untick the box.
	useEffect(() => {
		const form = slot?.closest('form');
		if (!form || !['turnstile', 'recaptcha_v2'].includes(captchaType)) return;
		const onAnswer = () => {
			if ('turnstile' === captchaType && window.turnstile && null !== widgetIdRef.current) window.turnstile.reset(widgetIdRef.current);
			if ('recaptcha_v2' === captchaType && window.grecaptcha && null !== v2IdRef.current) window.grecaptcha.reset(v2IdRef.current);
		};
		form.addEventListener('bblocks-form-answer', onAnswer);
		return () => form.removeEventListener('bblocks-form-answer', onAnswer);
	}, [slot, captchaType]);

	if (!slot) return null;

	return createPortal(<>
		{honeypot && <div className='b-blocks-b-form-hp' aria-hidden='true'>
			<label>{text.leaveEmpty}<input type='text' name='bblocks_website_url' tabIndex={-1} autoComplete='off' defaultValue='' /></label>
		</div>}
		{tokenUrl && <input type='hidden' name='bblocks_token' value={token} />}
		{'recaptcha' === captchaType && <input type='hidden' name='bblocks_captcha' ref={recaptchaInputRef} defaultValue='' />}
		{'recaptcha' === captchaType && <RecaptchaNote />}
		{'turnstile' === captchaType && <div className='b-blocks-b-form-captcha' ref={widgetElRef} />}
		{'recaptcha_v2' === captchaType && <div className='b-blocks-b-form-captcha is-recaptcha-v2' ref={v2ElRef} />}
		{/* Login: "Forgot password?" (Account Options); WordPress' lost-password screen sends the email. */}
		{forgot?.url && <a className='b-blocks-b-form-forgot' href={sanitizeURL(forgot.url) || undefined} style={forgot.color ? { color: forgot.color } : undefined}>{forgot.text}</a>}
	</>, slot);
};
export default AuthFields;
