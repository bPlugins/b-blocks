import { useEffect, useRef, useState } from 'react';
import { LoadingIcon } from '../../utils/icons';
import { loadScript, loadRecaptcha, TURNSTILE_SRC } from '../../utils/captchaLoader';
import oldClass from '../../../utils/oldClass';

// Texts shown in the browser, translated by PHP (RegisterBlocks.php formText(), printed as
// window.bBlocksFormText on the page and in the editor): no @wordpress/i18n here. English is the fallback.
const text = {
	recaptcha: 'Protected by reCAPTCHA',
	privacy: 'Privacy',
	terms: 'Terms',
	checkFields: 'Please check the highlighted fields.',
	completeCheck: 'Please complete the security check.',
	checkNotLoaded: 'The security check could not load. Please allow Google reCAPTCHA on this site (for example turn off an ad blocker), reload the page and try again.',
	wentWrong: 'Something went wrong.',
	errorDefault: 'Something went wrong!',
	leaveEmpty: 'Leave this field empty',
	...(window.bBlocksFormText || {})
};

const ERROR_CLASS = 'b-blocks-input-field-error-container';
const HONEYPOT = 'bblocks_website_url';
// The server rejects a submit made sooner than this after the token was issued (time trap).
const MIN_AGE = 3200;
// Tokens are valid for 2 hours on the server; renew a little earlier.
const MAX_AGE = 100 * 60 * 1000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));


// reCAPTCHA v3 has no checkbox: this line (Google asks for it) shows visitors the form is protected.
const RecaptchaNote = () => <p className='b-blocks-b-form-captcha-note'>
	{text.recaptcha}
	{' · '}<a href='https://policies.google.com/privacy' target='_blank' rel='noopener noreferrer'>{text.privacy}</a>
	{' · '}<a href='https://policies.google.com/terms' target='_blank' rel='noopener noreferrer'>{text.terms}</a>
</p>;

/**
 * Contact & Lead forms (Contact type). Login and Register keep BForm and admin-ajax.
 *
 * Submits as JSON to the b-blocks/v1/form REST routes. The browser sends only the form id, where
 * the form was shown and the field values: recipients, rules and actions are read on the server
 * from the saved block. The page may be served from a cache, so no nonce in the HTML is needed:
 * a short-lived signed token is fetched when the visitor first interacts with the form.
 */
// `editorCaptcha` (editor only, from Edit.js): the captcha preview shown in place of the widget in the editor.
const LeadForm = ({ children, attributes, isFrontend = false, lead = {}, editorCaptcha = null }) => {
	const { formId, postId, button, message = {}, formSuccess = {} } = attributes;
	// The saved error message; while it is still the block's English default it is shown translated.
	const errorMessage = 'Something went wrong!' === message?.error?.default ? text.errorDefault : message?.error?.default;
	// Full route URLs from render.php; query arguments are added with the URL API, so plain
	// permalinks ("…/index.php?rest_route=…") work too.
	const tokenUrl = lead.tokenUrl;
	const submitUrl = lead.submitUrl;

	const formRef = useRef(null);
	const tokenRef = useRef(null);
	// The token request in flight: focus, clicks and the submit all share it instead of each
	// starting their own.
	const pendingTokenRef = useRef(null);
	// Set synchronously: React state is not updated yet when a second submit arrives in the same
	// tick (double click, Enter + click), so `status` alone cannot stop a second request.
	const sendingRef = useRef(false);
	const [status, setStatus] = useState('');
	const [notice, setNotice] = useState('');

	// Captcha (Settings → Integration keys, Spam Protection panel). The page only gets the public site
	// key; '' means the form has no captcha or the site has no keys, and nothing is loaded.
	const captchaType = isFrontend ? (lead.captcha?.siteKey ? lead.captcha.type : 'none') : (attributes.formSpam?.captcha || 'none');
	const siteKey = lead.captcha?.siteKey || '';
	const widgetElRef = useRef(null);
	const widgetIdRef = useRef(null);
	const turnstileTokenRef = useRef('');
	// reCAPTCHA v2: the checkbox widget and the answer Google gives when it is ticked.
	const v2ElRef = useRef(null);
	const v2IdRef = useRef(null);
	const v2TokenRef = useRef('');

	useEffect(() => {
		if (!isFrontend || 'turnstile' !== captchaType || !siteKey) return;
		let gone = false;
		loadScript(TURNSTILE_SRC).then(() => {
			if (gone || !widgetElRef.current || !window.turnstile) return;
			widgetIdRef.current = window.turnstile.render(widgetElRef.current, {
				sitekey: siteKey,
				action: 'bblocks_form',
				callback: (t) => { turnstileTokenRef.current = t; },
				'expired-callback': () => { turnstileTokenRef.current = ''; },
				'error-callback': () => { turnstileTokenRef.current = ''; }
			});
		}).catch(() => {});
		return () => {
			gone = true;
			if (null !== widgetIdRef.current && window.turnstile) window.turnstile.remove(widgetIdRef.current);
		};
	}, [captchaType, siteKey]);

	// reCAPTCHA: Google's script (v3 badge, v2 checkbox) loads when the form comes into view, so the visitor
	// sees the protection before typing; a page that never shows the form never loads it.
	useEffect(() => {
		if (!isFrontend || !['recaptcha', 'recaptcha_v2'].includes(captchaType) || !siteKey || !formRef.current) return;
		let gone = false;
		const load = () => loadRecaptcha().then(() => {
			if ('recaptcha_v2' !== captchaType || gone || !v2ElRef.current || null !== v2IdRef.current) return;
			v2IdRef.current = window.grecaptcha.render(v2ElRef.current, {
				sitekey: siteKey,
				theme: lead.captcha.theme || 'light',
				// The normal checkbox is 304px wide: in a narrower form (phones, sidebars) the compact one is used.
				size: 'compact' === lead.captcha.size || (v2ElRef.current.offsetWidth || formRef.current?.offsetWidth || 0) < 304 ? 'compact' : 'normal',
				callback: (t) => { v2TokenRef.current = t; },
				'expired-callback': () => { v2TokenRef.current = ''; },
				'error-callback': () => { v2TokenRef.current = ''; }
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
		observer.observe(formRef.current);
		return () => {
			gone = true;
			observer.disconnect();
		};
	}, [captchaType, siteKey]);

	// A captcha answer works once: get a fresh one after every reply from the server.
	const resetCaptcha = () => {
		if ('turnstile' === captchaType && window.turnstile && null !== widgetIdRef.current) {
			turnstileTokenRef.current = '';
			window.turnstile.reset(widgetIdRef.current);
		}
		if ('recaptcha_v2' === captchaType && window.grecaptcha && null !== v2IdRef.current) {
			v2TokenRef.current = '';
			window.grecaptcha.reset(v2IdRef.current);
		}
	};

	const getCaptcha = async () => {
		if ('turnstile' === captchaType) {
			return turnstileTokenRef.current || (window.turnstile && null !== widgetIdRef.current ? window.turnstile.getResponse(widgetIdRef.current) || '' : '');
		}
		if ('recaptcha' === captchaType) {
			// Google's script can be blocked (ad blockers, privacy settings) or never answer: after 10 seconds
			// without a token the visitor is told so, instead of a generic error or an endless spinner.
			const token = await Promise.race([
				loadRecaptcha().then(() => window.grecaptcha.execute(siteKey, { action: 'bblocks_form' })),
				wait(10000).then(() => '')
			]).catch(() => '');
			if (!token) throw new Error('captcha');
			return token;
		}
		if ('recaptcha_v2' === captchaType) {
			return v2TokenRef.current || (window.grecaptcha && null !== v2IdRef.current ? window.grecaptcha.getResponse(v2IdRef.current) || '' : '');
		}
		return '';
	};

	const getToken = () => {
		if (tokenRef.current && Date.now() - tokenRef.current.at < MAX_AGE) return Promise.resolve(tokenRef.current);
		if (!pendingTokenRef.current) {
			pendingTokenRef.current = fetchToken().finally(() => { pendingTokenRef.current = null; });
		}
		return pendingTokenRef.current;
	};

	const fetchToken = async () => {
		const url = new URL(tokenUrl, window.location.href);
		url.searchParams.set('formId', formId);
		const res = await fetch(url.toString(), { credentials: 'same-origin', cache: 'no-store' });
		const json = await res.json();
		if (!res.ok || !json?.token) throw new Error('token');
		tokenRef.current = { token: json.token, at: Date.now() };
		// Date fields count "relative to today" from the site's date (input-field Fields/Field.js).
		if (json.today && formRef.current) {
			formRef.current.dataset.today = json.today;
			formRef.current.dispatchEvent(new CustomEvent('bblocks:form-today', { detail: json.today, bubbles: true }));
		}
		return tokenRef.current;
	};

	const prefetchToken = () => {
		if (isFrontend && !tokenRef.current) getToken().catch(() => { tokenRef.current = null; });
		// reCAPTCHA loads on the first interaction, not with the page.
		if (isFrontend && 'recaptcha' === captchaType) loadRecaptcha().catch(() => {});
	};

	const containerOf = (formEl, name) => formEl.querySelector(`.b-blocks-input-field-validation-${CSS.escape(name)}`);

	// Show or clear the error of one field. `text` (from the server) replaces the field's own message.
	const mark = (container, bad, text = '') => {
		container.classList.toggle(ERROR_CLASS, bad);
		const control = container.querySelector('input:not([type=hidden]), select, textarea');
		const msgEl = container.querySelector('.b-blocks-input-field-error-message');
		if (msgEl && text) msgEl.textContent = text;
		if (msgEl && !msgEl.id) msgEl.id = `${formId}-${Math.random().toString(36).slice(2, 8)}-error`;
		if (control) {
			if (bad) {
				control.setAttribute('aria-invalid', 'true');
				const ids = (control.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
				if (msgEl && !ids.includes(msgEl.id)) control.setAttribute('aria-describedby', [...ids, msgEl.id].join(' '));
			} else {
				control.removeAttribute('aria-invalid');
			}
		}
		return control;
	};

	// Clear a field's error as soon as its value becomes valid.
	const onInput = (e) => {
		const container = e.target.closest?.('.b-blocks-input-field-container');
		if (container?.classList.contains(ERROR_CLASS) && 'false' === container.dataset.iserror) mark(container, false);
	};

	const collect = (formEl) => {
		const fields = {};
		new FormData(formEl).forEach((v, k) => {
			if (HONEYPOT === k || 'string' !== typeof v) return;
			if (k.endsWith('[]')) {
				const key = k.slice(0, -2);
				(fields[key] = fields[key] || []).push(v);
			} else {
				fields[k] = v;
			}
		});
		// Values only the browser knows. Everything else of a hidden field is filled by the server.
		formEl.querySelectorAll('input[type=hidden][data-source]').forEach((h) => {
			const src = h.dataset.source;
			if ('pageUrl' === src) fields[h.name] = window.location.href;
			if ('referrer' === src) fields[h.name] = document.referrer;
			if ('query' === src) fields[h.name] = new URLSearchParams(window.location.search).get(h.dataset.query || '') || '';
		});
		return fields;
	};

	// Checks every field, marks errors and returns the first bad control.
	const checkFields = (formEl) => {
		let firstBad = null;
		formEl.querySelectorAll('.b-blocks-input-field-container[data-iserror]').forEach((container) => {
			const bad = 'true' === container.dataset.iserror;
			const control = mark(container, bad);
			if (bad && !firstBad) firstBad = control;
		});
		return firstBad;
	};

	const onSubmit = async (e) => {
		e.preventDefault();
		if (!isFrontend || sendingRef.current) return;
		const formEl = e.target;

		// Client-side check first: each field keeps its own state in data-iserror.
		const firstBad = checkFields(formEl);
		if (firstBad) {
			setStatus('error');
			setNotice(text.checkFields);
			window.requestAnimationFrame(() => firstBad.focus());
			return;
		}

		// Turnstile: the visitor may still have to finish the check.
		if ('turnstile' === captchaType && !(await getCaptcha())) {
			setStatus('error');
			setNotice(text.completeCheck);
			return;
		}
		// reCAPTCHA v2: the box must be ticked; with no widget at all (after waiting up to 10 seconds for a script
		// still on its way), Google's script did not load.
		if ('recaptcha_v2' === captchaType && null === v2IdRef.current) await Promise.race([loadRecaptcha().catch(() => {}), wait(10000)]);
		if ('recaptcha_v2' === captchaType && !(await getCaptcha())) {
			setStatus('error');
			setNotice(null === v2IdRef.current
				? text.checkNotLoaded
				: text.completeCheck);
			return;
		}

		sendingRef.current = true;
		setStatus('sending');
		setNotice('');
		try {
			let token = await getToken();
			const age = Date.now() - token.at;
			if (age < MIN_AGE) await wait(MIN_AGE - age);
			const captcha = 'none' === captchaType ? '' : await getCaptcha();

			const payload = {
				formId,
				postId,
				pageId: lead.pageId || 0,
				token: token.token,
				hp: new FormData(formEl).get(HONEYPOT) || '',
				...(captcha ? { captcha } : {}),
				fields: collect(formEl)
			};
			const res = await fetch(submitUrl, {
				method: 'POST',
				credentials: 'same-origin',
				headers: { 'Content-Type': 'application/json', ...(lead.nonce ? { 'X-WP-Nonce': lead.nonce } : {}) },
				body: JSON.stringify(payload)
			});
			const json = await res.json().catch(() => ({}));

			if (res.ok && json?.success) {
				tokenRef.current = null; // one token per submission
				setStatus('success');
				setNotice(json.message || formSuccess.message || '');
				formEl.reset();
				if (json.redirect) setTimeout(() => { window.location.href = json.redirect; }, 800);
				return;
			}

			// Field errors from the server.
			let first = null;
			Object.entries(json?.errors || {}).forEach(([name, text]) => {
				const container = containerOf(formEl, name);
				if (!container) return;
				const control = mark(container, true, text);
				if (!first) first = control;
			});
			if (first) window.requestAnimationFrame(() => first.focus());
			// Field errors mean the token passed; any other refusal gets a fresh token next time.
			if (!json?.errors) tokenRef.current = null;
			setStatus('error');
			setNotice(json?.message || json?.data?.message || errorMessage || text.wentWrong);
		} catch (err) {
			tokenRef.current = null;
			setStatus('error');
			setNotice('captcha' === err?.message
				? text.checkNotLoaded
				: (errorMessage || text.wentWrong));
		} finally {
			sendingRef.current = false;
			resetCaptcha();
		}
	};

	const demoSuccess = !isFrontend && message.isShowDemoSuccess;
	const demoError = !isFrontend && message.isShowDemoError;
	const sending = 'sending' === status;

	return <div className='b-blocks-b-form-wrapper b-blocks-b-form-lead'>
		<form onSubmit={onSubmit} className='b-blocks-b-form-container' ref={formRef} noValidate onFocusCapture={prefetchToken} onPointerDownCapture={prefetchToken} onInput={onInput} data-bb-form={formId}>
			{children}
			{/* Spam trap: invisible to people, filled in by many bots. */}
			<div className='b-blocks-b-form-hp' aria-hidden='true'>
				<label>{text.leaveEmpty}<input type='text' name={HONEYPOT} tabIndex={-1} autoComplete='off' defaultValue='' /></label>
			</div>
			{'turnstile' === captchaType && isFrontend && <div className='b-blocks-b-form-captcha' ref={widgetElRef} />}
			{'recaptcha_v2' === captchaType && isFrontend && <div className='b-blocks-b-form-captcha is-recaptcha-v2' ref={v2ElRef} />}
			{!isFrontend && editorCaptcha}
			{'recaptcha' === captchaType && <RecaptchaNote />}
			<div className='b-blocks-form-button-wrapper'>
				<button className='b-blocks-form-submitBtn' type='submit' disabled={sending} aria-busy={sending}>
					{'Submit' === button.button.text ? (text.authSubmit || 'Submit') : button.button.text} {(sending && isFrontend) && <LoadingIcon className={`b-blocks-b-form-button-loading-spinner${oldClass('b-form-button-loading-spinner')}`} />}
					{(!isFrontend && attributes.styles?.buttonStyle?.spinner?.isDemo) && <LoadingIcon className={`b-blocks-b-form-button-loading-spinner${oldClass('b-form-button-loading-spinner')}`} />}
				</button>
			</div>
		</form>

		<div role='status' aria-live='polite'>
			{(('success' === status && notice) || demoSuccess) && <div className='b-blocks-b-form-success-message'>
				<span>{demoSuccess ? formSuccess.message : notice}</span>
			</div>}
		</div>
		<div role='alert'>
			{(('error' === status && notice) || demoError) && <div className='b-blocks-b-form-error-message'>
				<span>{demoError ? errorMessage : notice}</span>
			</div>}
		</div>
	</div>;
};
export default LeadForm;
