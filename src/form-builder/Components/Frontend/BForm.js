import { useEffect, useRef, useState } from 'react';
import { sanitizeURL } from '../../../../../bpl-tools/utils/common';
import { LoadingIcon } from '../../utils/icons';
import oldClass from '../../../utils/oldClass';

// Texts shown in the browser, translated by PHP (RegisterBlocks.php formText(), printed as
// window.bBlocksFormText on the page and in the editor): no @wordpress/i18n here. English is the fallback.
const text = {
	errorDefault: 'Something went wrong!',
	acceptTerms: 'Please accept the terms and conditions.',
	authSubmit: 'Submit',
	notRegistered: 'Not registered yet?',
	createAccount: 'Create an Account',
	haveAccount: 'Already have an account?',
	signIn: 'Sign In',
	termsAccept: 'I Accept',
	termsLink: 'the Terms and Conditions.',
	loginDone: 'Login completed successfully!',
	registerDone: 'Registration completed successfully!',
	forgotPassword: 'Forgot password?',
	incorrectEmail: 'Incorrect email',
	incorrectUsername: 'Incorrect username',
	incorrectPassword: 'Incorrect password',
	...(window.bBlocksFormText || {})
};

const ERROR_CLASS = 'b-blocks-input-field-error-container';

// Texts still at their English default (block.json, the editor's Login/Register starting texts) are shown translated;
// a text the author typed is shown as typed.
const DEFAULT_TEXTS = {
	'Submit': text.authSubmit,
	'Not registered yet?': text.notRegistered,
	'Create an Account': text.createAccount,
	'Already have an account?': text.haveAccount,
	'Sign In': text.signIn,
	'I Accept': text.termsAccept,
	'the Terms and Conditions.': text.termsLink,
	'Login completed successfully!': text.loginDone,
	'Registration completed successfully!': text.registerDone
};

// Login errors of WordPress shown on their field (error code => field name, text).
const LOGIN_ERRORS = {
	invalid_email: ['email', text.incorrectEmail],
	invalid_username: ['username', text.incorrectUsername],
	incorrect_password: ['password', text.incorrectPassword]
};

const BForm = ({ children, attributes, isFrontend = false }) => {
	const { form, button, termsConditions, message, formId, postId, formOptions, styles } = attributes;
	const navigation = button?.navigation || {};
	const isShowSuccessMsg = !isFrontend && message.isShowDemoSuccess;
	const isShowErrorMsg = !isFrontend && message.isShowDemoError;

	const [isLoading, setIsLoading] = useState(false);
	const [isSuccess, setIsSuccess] = useState(false);
	// The error box: '' hidden, else its text.
	const [errorText, setErrorText] = useState('');
	const formRef = useRef(null);

	// Register: the password is a new one, so password managers offer to create and save it (the field itself
	// says current-password, right for Login). Fields are drawn on their own and moved into the form after it, so
	// the ones that arrive later are caught too.
	useEffect(() => {
		const formEl = formRef.current;
		if ('register' !== form.formType || !formEl) return;
		const mark = () => formEl.querySelectorAll('input[type=password]:not([autocomplete="new-password"])').forEach((input) => input.setAttribute('autocomplete', 'new-password'));
		mark();
		const observer = new MutationObserver(mark);
		observer.observe(formEl, { childList: true, subtree: true });
		return () => observer.disconnect();
	}, [form.formType]);

	// The saved error message; the block's English default is shown translated.
	const defaultError = message.error.default && 'Something went wrong!' !== message.error.default ? message.error.default : text.errorDefault;

	// Show or clear the error of one field (data-iserror containers of Input Field). `msg` (from the server)
	// replaces the field's own message. Returns the field's control.
	const mark = (container, bad, msg = '') => {
		container.classList.toggle(ERROR_CLASS, bad);
		const control = container.querySelector('input:not([type=hidden]), select, textarea');
		const msgEl = container.querySelector('.b-blocks-input-field-error-message');
		if (msgEl && msg) msgEl.textContent = msg;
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

	const redirect = () => {
		const typed = (formOptions.customUrl || formOptions.redirectUrl || '').trim();
		// An address typed without a scheme (example.com/thanks) gets https://, as Lead forms accept it (the same test as esc_url()).
		const url = typed && !typed.includes(':') && !/^[/#?]/.test(typed) ? `https://${typed}` : typed;
		// Only web addresses (absolute, protocol-relative or on this site): never javascript: and the like.
		const isWeb = /^(https?:)?\/\//i.test(url) || /^\/(?!\/)/.test(url);
		if (url && isWeb && !formOptions.redirectPrevious) {
			setTimeout(() => { window.location.href = url; }, 500);
		} else if (formOptions.redirectPrevious) {
			setTimeout(() => { window.history.back(); }, 1000);
		} else {
			// No address set: the home page, after the success message has been seen (it was left at once before).
			setTimeout(() => { window.location.href = attributes.homeUrl || '/'; }, 1200);
		}
	};

	// The server refused: field errors go on their fields, anything else in the error box.
	const showServerError = (formEl, err) => {
		const fields = [...formEl.querySelectorAll('.b-blocks-input-field-container[data-iserror]')];
		const containerOf = (name) => fields.find((c) => c.querySelector(`[name="${CSS.escape(name)}"], [name="${CSS.escape(name)}[]"]`));
		const plain = (s) => (new DOMParser().parseFromString(String(s || ''), 'text/html').body.textContent || '').trim();
		const serverText = plain(err.message);
		const onFields = [];

		if (err.errors && 'object' === typeof err.errors) {
			Object.entries(err.errors).forEach(([name, msg]) => onFields.push([containerOf(name), plain(msg)]));
		} else if ('login' === form.formType && LOGIN_ERRORS[err.errorCode]) {
			const [name, msg] = LOGIN_ERRORS[err.errorCode];
			onFields.push([containerOf(name), msg]);
		} else if ('email_domain' === err.errorCode) {
			// Register, Security panel: the email's domain is not allowed (AuthGuard.php).
			onFields.push([containerOf('email'), serverText]);
		} else if ('register' === form.formType && serverText && !err.errorCode) {
			// Register messages name their field (Username is required, …).
			const lower = serverText.toLowerCase();
			fields.forEach((c) => {
				const name = c.querySelector('[name]')?.name?.replace(/\[\]$/, '');
				if (name && lower.includes(name.toLowerCase())) onFields.push([c, serverText]);
			});
		}

		let firstBad = null;
		fields.forEach((c) => mark(c, false));
		onFields.forEach(([c, msg]) => {
			if (!c) return;
			const control = mark(c, true, msg);
			if (!firstBad) firstBad = control;
		});
		if (firstBad) {
			firstBad.focus();
			return;
		}
		// The nonce failed or an unknown error: the form's own error message.
		setErrorText(!serverText || /^Something went wrong/i.test(serverText) ? defaultError : serverText);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!isFrontend || isLoading) return;
		const formEl = e.target;
		setErrorText('');
		setIsSuccess(false);

		// Every field keeps its own state in data-iserror (fields hidden by their conditions are never in error).
		let firstBad = null;
		formEl.querySelectorAll('.b-blocks-input-field-container[data-iserror]').forEach((container) => {
			const bad = 'true' === container.dataset.iserror;
			const control = mark(container, bad);
			if (bad && !firstBad) firstBad = control;
		});
		// Terms and Conditions (no field message of its own: the error box says it).
		const terms = formEl.querySelector('input[name="bblocks_terms"]');
		const termsBad = !!terms && !terms.checked;
		if (terms) {
			if (termsBad) {
				terms.setAttribute('aria-invalid', 'true');
				terms.setAttribute('aria-describedby', `${formId}-form-error`);
			} else {
				terms.removeAttribute('aria-invalid');
			}
		}
		if (firstBad || termsBad) {
			(firstBad || terms).focus();
			// A field shows its own message (no general box next to it); the box is only for Terms and Conditions,
			// which has no message of its own.
			if (termsBad) setErrorText(text.acceptTerms);
			return;
		}

		setIsLoading(true);
		try {
			// A fresh nonce for every submit: the one printed in a cached page may have expired.
			let nonce = window.bBlocksCursorDataConfig?.nonce || '';
			if (attributes.nonceUrl) {
				const sep = attributes.nonceUrl.includes('?') ? '&' : '?';
				const res = await fetch(`${attributes.nonceUrl}${sep}formId=${encodeURIComponent(formId)}`, { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
				const json = res?.ok ? await res.json().catch(() => null) : null;
				if (json?.nonce) nonce = json.nonce;
			}

			// The form's own FormData: fields with several values (checkboxes) keep them all.
			const body = new FormData(formEl);
			body.append('action', 'bblocks_form_submit');
			body.append('_nonce', nonce);
			body.append('type', form.formType);
			body.append('current_post_id', postId || '');
			body.append('page_id', attributes.pageId || 0);
			body.append('formId', formId);

			const res = await fetch(attributes.ajaxUrl, { method: 'POST', body, credentials: 'same-origin' });
			const json = await res.json().catch(() => null);
			if (json?.success) {
				formEl.querySelectorAll('.b-blocks-input-field-container[data-iserror]').forEach((c) => mark(c, false));
				setIsSuccess(true);
				formEl.reset();
				if (formOptions.isRedirect) redirect();
			} else {
				const err = json?.data;
				showServerError(formEl, 'string' === typeof err ? { message: err } : (err || {}));
			}
		} catch {
			setErrorText(defaultError);
		}
		// A captcha answer works once: AuthFields.js gets a fresh one.
		formEl.dispatchEvent(new Event('bblocks-form-answer'));
		setIsLoading(false);
	};

	return <div className="b-blocks-b-form-wrapper">
		<form onSubmit={handleSubmit} onInput={onInput} onChange={onInput} className="b-blocks-b-form-container" ref={formRef} noValidate={isFrontend} aria-busy={isLoading || undefined}>
			{children}
			{/* Editor preview of the Login form's "Forgot password?" link (Account Options). On the page AuthFields.js
			    draws it from render.php, with the real lost-password address. */}
			{!isFrontend && 'login' === form.formType && attributes.loginOptions?.forgotPassword?.show && <a className='b-blocks-b-form-forgot' href='#' onClick={(e) => e.preventDefault()} style={attributes.loginOptions.forgotPassword.color ? { color: attributes.loginOptions.forgotPassword.color } : undefined}>{attributes.loginOptions.forgotPassword.text || text.forgotPassword}</a>}
			{(termsConditions.show && form.formType === 'register') && (
				<div className="b-blocks-b-form-termsConditionWrapper">
					<label className="b-blocks-b-form-checkbox-container">
						<input type="checkbox" name="bblocks_terms" value="1" required aria-label={`${DEFAULT_TEXTS[termsConditions.label.first] || termsConditions.label.first} ${DEFAULT_TEXTS[termsConditions.label.second] || termsConditions.label.second}`.trim()} />
						<span className="b-blocks-b-form-checkmark"></span>
					</label>
					<label className="b-blocks-b-blocks-termsConditionWrapper-first">{DEFAULT_TEXTS[termsConditions.label.first] || termsConditions.label.first}</label>
					<a className="b-blocks-b-blocks-termsConditionWrapper-link" href={sanitizeURL(termsConditions.url) || undefined}>{DEFAULT_TEXTS[termsConditions.label.second] || termsConditions.label.second}</a>
				</div>
			)}
			<div className="b-blocks-form-button-wrapper">
				<button className='b-blocks-form-submitBtn' type="submit" disabled={isLoading || undefined}>{DEFAULT_TEXTS[button.button.text] || button.button.text} {(isLoading && isFrontend) && <LoadingIcon className={`b-blocks-b-form-button-loading-spinner${oldClass('b-form-button-loading-spinner')}`} />} {(!isFrontend && styles.buttonStyle.spinner.isDemo) && <LoadingIcon className={`b-blocks-b-form-button-loading-spinner${oldClass('b-form-button-loading-spinner')}`} />} </button>
				{(navigation.isNavigation && (navigation.first?.text || navigation.second?.text)) && <div className="b-blocks-form-button-navigation-wrapper"><p className="b-blocks-form-button-navigation-text">{DEFAULT_TEXTS[navigation.first?.text] || navigation.first?.text}</p> <a className="b-blocks-form-button-navigation-link" href={sanitizeURL(navigation.second?.url) || attributes.navUrl || undefined}>{DEFAULT_TEXTS[navigation.second?.text] || navigation.second?.text}</a> </div>}
			</div>
		</form>

		{(isSuccess && message.success.successFulRegistration) && <div className="b-blocks-b-form-success-message" role="status">
			<span>{DEFAULT_TEXTS[message.success.successFulRegistration] || message.success.successFulRegistration}</span>
		</div>}
		{isShowSuccessMsg && <div className="b-blocks-b-form-success-message">
			<span>{DEFAULT_TEXTS[message.success.successFulRegistration] || message.success.successFulRegistration}</span>
		</div>}

		{errorText && <div id={`${formId}-form-error`} className="b-blocks-b-form-error-message" role="alert">
			<span>{errorText}</span>
		</div>}
		{isShowErrorMsg && <div className="b-blocks-b-form-error-message">
			<span>{message.error.default}</span>
		</div>}
	</div>
}
export default BForm;
