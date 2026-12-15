/**
 * Captcha provider scripts, shared by every Form block (LeadForm.js and AuthFields.js on the page; the editor
 * preview in the block editor's canvas).
 *
 * Google's api.js may be in a document only once. A v3 form needs it loaded as `?render=<v3 key>`; v2 widgets
 * also work with that copy (grecaptcha.render with the v2 key), while `?render=explicit` breaks v3. On the page,
 * view.js registers every form's captcha before any form mounts, and the address is chosen from all of them.
 *
 * Scripts are kept per document: the editor draws blocks inside an iframe, and Cloudflare's script only works in
 * the document that holds its widget (CaptchaPreview.js). On the page every call uses `document`, as before.
 */

const scriptsByDocument = new WeakMap();

/** Loads a script once per document, however many forms ask for it. */
export const loadScript = (src, doc = document) => {
	let scripts = scriptsByDocument.get(doc);
	if (!scripts) {
		scripts = {};
		scriptsByDocument.set(doc, scripts);
	}
	if (!scripts[src]) {
		scripts[src] = new Promise((resolve, reject) => {
			const el = doc.createElement('script');
			el.src = src;
			el.async = true;
			el.onload = resolve;
			el.onerror = () => { delete scripts[src]; reject(new Error('script')); };
			doc.head.appendChild(el);
		});
	}
	return scripts[src];
};

export const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

// The page's reCAPTCHA needs, from every form (view.js): the v3 site key, and the v2 widget language.
const recaptchaPage = { v3Key: '', hl: '' };

/** Called by view.js for each form, before any form mounts. `captcha` is render.php's { type, siteKey, hl }. */
export const registerCaptcha = (captcha) => {
	if (!captcha?.siteKey) return;
	if ('recaptcha' === captcha.type && !recaptchaPage.v3Key) recaptchaPage.v3Key = captcha.siteKey;
	if ('recaptcha_v2' === captcha.type && captcha.hl && !recaptchaPage.hl) recaptchaPage.hl = captcha.hl;
};

/**
 * Google's script, once per page, ready to use. A page with only v3 forms gets exactly the address it
 * always had (`api.js?render=<v3 key>`). (The editor shows Google's widget in its own preview frame instead:
 * see CaptchaPreview.js.)
 */
export const loadRecaptcha = () => {
	let src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(recaptchaPage.v3Key || 'explicit')}`;
	if (recaptchaPage.hl) src += `&hl=${encodeURIComponent(recaptchaPage.hl)}`;
	return loadScript(src).then(() => new Promise((resolve) => window.grecaptcha.ready(resolve)));
};
