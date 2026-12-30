import { useEffect, useRef, useState } from 'react';

import { useTypeValidate, dateLimit } from '../../hooks/useTypeValidate';
import { sanitizeHtml } from '../../../../utils/sanitizeHtml';
import Input from './Input';
import Textarea from './Textarea';
import Select from './Select';
import Choices from './Choices';
import Consent from './Consent';
import Range from './Range';
import oldClass from '../../../../utils/oldClass';

// Texts shown in the browser, translated by PHP (RegisterBlocks.php formText(), printed as
// window.bBlocksFormText on the page and in the editor): no @wordpress/i18n here. English is the fallback.
const text = {
	hiddenField: 'Hidden field: %s',
	fieldLabel: 'Input Field Label',
	fieldPlaceholder: 'Placeholder...',
	...(window.bBlocksFormText || {})
};

// Starting value of a field, also used when the form is reset.
const initialValue = (attributes) => {
	const { inputField = {}, typeOptions = {}, choices = [] } = attributes;
	const { type, value = '' } = inputField;
	const opts = typeOptions?.[type] || {};
	const picked = choices.filter((c) => c.selected).map((c) => String(c.value));

	if ('checkbox' === type || ('select' === type && opts.multiple)) return picked;
	if ('select' === type || 'radio' === type) return picked[0] || '';
	if ('consent' === type) return '';
	if ('date' === type && opts.defaultToday) return dateLimit({ minMode: 'today' }, 'min');
	if ('range' === type) return '' !== value ? value : (opts.min || '0');
	return value;
};

/**
 * Every field type added for the Contact & Lead forms. The four original types never come here
 * (see InputField.js), so their markup is unchanged. The wrapper keeps the original class names and
 * `data-iserror`, so the form's error handling and the existing styles work for every type.
 */
const Field = ({ attributes, isEditor = false }) => {
	const { inputField = {}, label = {}, options = {}, styles = {}, fieldOptions = {}, typeOptions = {} } = attributes;
	const { type, name } = inputField;
	// The block's English defaults show translated.
	const placeholder = 'Placeholder...' === inputField.placeholder ? text.fieldPlaceholder : (inputField.placeholder || '');
	const labelText = 'Input Field Label' === label.text ? text.fieldLabel : label.text;
	const { isLabel, isRequired, isShowRequiredIcon } = options;
	const { uid = '', helpText = '', readOnly = false, autocomplete = '' } = fieldOptions;
	const position = styles?.label?.position || 'top';
	const opts = typeOptions?.[type] || {};

	const id = `${uid || 'bbf'}-${name}`;
	const helpId = helpText ? `${id}-help` : undefined;
	const errorId = `${id}-error`;

	const ref = useRef(null);
	const [value, setValue] = useState(() => initialValue(attributes));
	// Text of a radio's "Other" choice. "Other" picked with empty text counts as no answer.
	const [otherText, setOtherText] = useState('');
	// The site's date (LeadForm sends it once the form token arrives), so "relative to today" date
	// limits match the server even when the visitor is in another timezone.
	const [today, setToday] = useState('');
	useEffect(() => {
		if (!['date', 'datetime'].includes(type)) return;
		const onToday = (e) => {
			if (!ref.current || !e.target?.contains?.(ref.current)) return;
			setToday(e.detail || '');
			if ('date' === type && opts.defaultToday) setValue(dateLimit({ minMode: 'today' }, 'min', false, e.detail || ''));
		};
		document.addEventListener('bblocks:form-today', onToday, true);
		return () => document.removeEventListener('bblocks:form-today', onToday, true);
	}, [type, opts.defaultToday]);

	// Reset with the form (after a successful submit), and pick up a changed default in the editor.
	useEffect(() => { setValue(initialValue(attributes)); }, [type, inputField.value, JSON.stringify(attributes.choices), JSON.stringify(opts)]);
	// On the front end the field is moved into its <form> after it first renders: listen on the
	// document and check that the form being reset is this field's form.
	useEffect(() => {
		const onReset = (e) => { if (ref.current && e.target?.contains?.(ref.current)) { setValue(initialValue(attributes)); setOtherText(''); } };
		document.addEventListener('reset', onReset, true);
		return () => document.removeEventListener('reset', onReset, true);
	}, [type, JSON.stringify(attributes.choices), JSON.stringify(opts)]);

	const answered = 'radio' === type && '__other' === value && !otherText.trim() ? '' : value;
	const { hasError, message } = useTypeValidate(answered, attributes, { fieldRef: ref, today });

	// A Step Break field (replaced by the Multi Step block) shows nothing.
	if ('step' === type) return null;

	if ('hidden' === type) {
		return <div ref={ref} className={`b-blocks-input-field-container b-blocks-input-field-hidden b-blocks-input-field-validation-${name}`} data-iserror={false}>
			{isEditor && <span className='b-blocks-input-field-hidden-chip'>{text.hiddenField.replace('%s', () => name)}</span>}
			{/* The server fills dynamic sources; the client only sends what the server cannot know (page URL, query value, referrer). */}
			<input type='hidden' name={name} value={'static' === (opts.source || 'static') ? (inputField.value || '') : ''} data-source={opts.source || 'static'} data-query={opts.query || ''} />
		</div>;
	}

	const isGroup = ['radio', 'checkbox'].includes(type);
	// A range slider always has a value: no required mark.
	const required = isRequired && isShowRequiredIcon && 'range' !== type && <span className='b-blocks-input-field-required'>*</span>;
	const control = { id, name, type, value, setValue, attributes, opts, readOnly, helpId, isEditor, otherText, setOtherText };

	const body = <>
		{['tel', 'number', 'date', 'time', 'datetime'].includes(type) && <Input {...control} placeholder={placeholder} autocomplete={autocomplete} today={today} />}
		{'textarea' === type && <Textarea {...control} placeholder={placeholder} />}
		{'select' === type && <Select {...control} />}
		{['radio', 'checkbox'].includes(type) && <Choices {...control} />}
		{'consent' === type && <Consent {...control} />}
		{'range' === type && <Range {...control} />}
		{helpText && <span id={helpId} className='b-blocks-input-field-help' dangerouslySetInnerHTML={{ __html: sanitizeHtml(helpText) }} />}
		<span id={errorId} className={`b-blocks-input-field-error-message b-blocks-input-field-error-${name}`}>{message || (isEditor && attributes.isShowDemoError ? (text.rules?.missing || 'This field is required.') : '')}</span>
	</>;

	// Editor preview of the Error Styles: the field drawn as after a failed send.
	const wrapperClass = `b-blocks-input-field-container b-blocks-label-position-${position}${oldClass(`label-position-${position}`)} b-blocks-input-field-validation-${name} b-blocks-input-field-type-${type}${isEditor && attributes.isShowDemoError ? ' b-blocks-input-field-error-container' : ''}`;

	if (isGroup) {
		return <fieldset ref={ref} data-iserror={hasError} className={`${wrapperClass} b-blocks-input-field-group`} aria-describedby={helpId}>
			{(labelText && isLabel) && <legend className='b-blocks-input-field-label'>{labelText} {required}</legend>}
			<div className='b-blocks-input-field-group-body'>{body}</div>
		</fieldset>;
	}

	return <div ref={ref} data-iserror={hasError} className={wrapperClass}>
		{(labelText && isLabel && 'consent' !== type) && <label htmlFor={id} className='b-blocks-input-field-label'>{labelText} {required}</label>}
		<div className='b-blocks-input-field-body'>{body}</div>
	</div>;
};

export default Field;