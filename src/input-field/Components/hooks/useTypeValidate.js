import { useEffect, useState } from 'react';
import { ruleDefaults } from '../../utils/constants';

const pad = (n) => String(n).padStart(2, '0');

// Min/max of a date or datetime field: a fixed value, or today ± N days (`mode` 'today'). Used for the
// input's min/max attributes and for validation, so both always agree. The server applies the same rule.
// `today` (YYYY-MM-DD) is the SITE's date, sent with the form token; without it (editor, before the
// first interaction) the browser's date is used.
export const dateLimit = (opts = {}, which = 'min', withTime = false, today = '') => {
	const mode = opts[`${which}Mode`] || '';
	if ('fixed' === mode) {
		return opts[which] || '';
	}
	if ('today' === mode) {
		const site = /^(\d{4})-(\d{2})-(\d{2})$/.exec(today);
		const d = site ? new Date(Number(site[1]), Number(site[2]) - 1, Number(site[3])) : new Date();
		d.setDate(d.getDate() + (parseInt(opts[`${which}Days`], 10) || 0));
		const day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
		return withTime ? `${day}T${'min' === which ? '00:00' : '23:59'}` : day;
	}
	return '';
};

/**
 * Validation for the new field types and the new rules of the four original types.
 *
 * Returns `{ hasError, message }`. `message` is computed even while the field is untouched — it only
 * becomes visible once the form marks the field with the error class on submit, exactly like the
 * original fields (useFieldValidate). For the original types only the NEW rules are checked here
 * (`extrasOnly`), so a field with none of them set behaves exactly as before.
 */
export const useTypeValidate = (value, attributes, { extrasOnly = false, fieldRef = null, today = '' } = {}) => {
	const { inputField = {}, options = {}, typeOptions = {}, fieldMessages = {}, choices = [] } = attributes;
	const { type = 'text' } = inputField;
	const opts = typeOptions?.[type] || {};
	const [tick, setTick] = useState(0);

	// On the front end a field is moved into its <form> only after it first renders, so the form is
	// looked up when needed, never stored.
	const formEl = () => fieldRef?.current?.closest('form') || null;

	// "Confirm email" depends on another field: re-check whenever its form changes.
	useEffect(() => {
		if ('email' !== type || !opts.confirmOf) return;
		const onInput = (e) => { if (formEl() && e.target?.form === formEl()) setTick((t) => t + 1); };
		document.addEventListener('input', onInput, true);
		return () => document.removeEventListener('input', onInput, true);
	}, [type, opts.confirmOf]);

	const msg = (rule, limit = '') => (fieldMessages?.[rule] || ruleDefaults[rule] || '').replace('%s', limit);

	const values = Array.isArray(value) ? value : ('' === value || null === value || undefined === value ? [] : [String(value)]);
	const isEmpty = 0 === values.filter((v) => '' !== String(v).trim()).length;

	const check = () => {
		if (isEmpty) {
			if (extrasOnly) return ''; // the original hook already handles "required".
			return options.isRequired ? msg('missing') : '';
		}
		const v = String(values[0]).trim();
		const num = (x) => ('' === x || undefined === x || null === x || isNaN(Number(x)) ? null : Number(x));

		switch (type) {
			case 'text':
			case 'textarea': {
				const min = num(opts.minLength), max = num(opts.maxLength);
				if (null !== min && v.length < min) return msg('minLength', min);
				if (null !== max && v.length > max) return msg('maxLength', max);
				if ('text' === type && opts.pattern) {
					try {
						if (!new RegExp(`^(?:${opts.pattern})$`).test(v)) return msg('pattern');
					} catch (e) { /* An invalid pattern is ignored, as on the server. */ }
				}
				return '';
			}
			case 'email': {
				const domain = v.split('@').pop().toLowerCase();
				const list = (s = '') => s.split(/[\s,]+/).map((d) => d.trim().toLowerCase().replace(/^@/, '')).filter(Boolean);
				const allowed = list(opts.allowedDomains), blocked = list(opts.blockedDomains);
				if (v.includes('@') && ((allowed.length && !allowed.includes(domain)) || blocked.includes(domain))) return msg('domain');
				if (opts.confirmOf && formEl()) {
					const other = formEl().querySelector(`[name="${CSS.escape(opts.confirmOf)}"]`);
					if (other && other.value.trim() !== v) return msg('match');
				}
				return '';
			}
			case 'url':
				// An address with a real host (example.com, localhost or an IP), http(s):// or none, no spaces
				// (same rule as ContactHandler.php).
				if (!/^(https?:\/\/)?(localhost|(\d{1,3}\.){3}\d{1,3}|([a-z0-9\u00a1-\uffff]([a-z0-9\u00a1-\uffff-]*[a-z0-9\u00a1-\uffff])?\.)+[a-z\u00a1-\uffff]{2,})(:\d{1,5})?([/?#]\S*)?$/i.test(v)) return msg('invalid');
				if (opts.httpsOnly && !/^https:\/\//i.test(v)) return msg('invalid');
				return '';
			case 'tel': {
				const digits = v.replace(/[\s()+\-.]/g, '');
				if (!/^\d+$/.test(digits)) return msg('invalid');
				const min = num(opts.minLength), max = num(opts.maxLength);
				if (null !== min && digits.length < min) return msg('minLength', min);
				if (null !== max && digits.length > max) return msg('maxLength', max);
				if (opts.pattern) {
					try {
						if (!new RegExp(`^(?:${opts.pattern})$`).test(v)) return msg('pattern');
					} catch (e) { /* ignored */ }
				}
				return '';
			}
			case 'number':
			case 'range': {
				const n = num(v);
				if (null === n) return msg('invalid');
				const min = num(opts.min ?? ('range' === type ? 0 : '')), max = num(opts.max ?? ('range' === type ? 100 : ''));
				if (null !== min && n < min) return msg('min', min);
				if (null !== max && n > max) return msg('max', max);
				const step = num(opts.step);
				if (step && step > 0) {
					const base = null !== min ? min : 0;
					const q = (n - base) / step;
					if (Math.abs(q - Math.round(q)) > 1e-9) return msg('step');
				}
				return '';
			}
			case 'select':
			case 'radio':
			case 'checkbox': {
				const allowed = choices.map((c) => String(c.value));
				const otherOn = 'radio' === type && opts.other;
				const bad = values.some((x) => !allowed.includes(String(x)) && !(otherOn && '__other' === x));
				if (bad) return msg('invalid');
				const count = values.length;
				const minS = num(opts.minSelect), maxS = num(opts.maxSelect);
				if ('checkbox' === type && null !== minS && count < minS) return msg('minSelect', minS);
				if (('checkbox' === type || opts.multiple) && null !== maxS && count > maxS) return msg('maxSelect', maxS);
				return '';
			}
			case 'date':
			case 'datetime': {
				const withTime = 'datetime' === type;
				const re = withTime ? /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/ : /^\d{4}-\d{2}-\d{2}$/;
				if (!re.test(v)) return msg('invalid');
				const min = dateLimit(opts, 'min', withTime, today), max = dateLimit(opts, 'max', withTime, today);
				if (min && v < min) return msg('min', min.replace('T', ' '));
				if (max && v > max) return msg('max', max.replace('T', ' '));
				return '';
			}
			case 'time': {
				if (!/^\d{2}:\d{2}(:\d{2})?$/.test(v)) return msg('invalid');
				const t = v.slice(0, 5);
				if (opts.min && t < opts.min) return msg('min', opts.min);
				if (opts.max && t > opts.max) return msg('max', opts.max);
				// Step (minutes), counted from Earliest or midnight, as the browser does.
				const step = num(opts.step);
				if (step && step > 0) {
					const minutes = (x) => Number(x.slice(0, 2)) * 60 + Number(x.slice(3, 5));
					const base = /^\d{2}:\d{2}/.test(opts.min || '') ? minutes(opts.min) : 0;
					const q = (minutes(t) - base) / step;
					if (Math.abs(q - Math.round(q)) > 1e-9 || (v.length > 5 && '00' !== v.slice(6, 8))) return msg('step');
				}
				return '';
			}
			default:
				return '';
		}
	};

	const message = check();
	// `tick` only forces a re-check; reference it so the linter keeps the state.
	void tick;
	return { hasError: '' !== message, message };
};
