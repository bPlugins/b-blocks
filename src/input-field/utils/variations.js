import { __ } from '@wordpress/i18n';

// Inserter entries, one per field type. Each starts with a sensible label, placeholder and name;
// Edit.js gives a just-inserted field a unique name when its name is already taken in the form.
const field = (type, title, label, name, placeholder = '', extra = {}) => ({
	name: `b-blocks-${type}`,
	title,
	scope: ['inserter', 'transform'],
	keywords: [type, __('field', 'b-blocks'), __('form', 'b-blocks')],
	isActive: (attributes) => attributes?.inputField?.type === type,
	attributes: {
		inputField: { type, placeholder, value: '', icon: '', name },
		label: { text: label },
		// 'new' marks a just-inserted field: Edit.js gives it an id and, if needed, a unique name.
		fieldOptions: { uid: 'new', helpText: '', autocomplete: '', readOnly: false, width: { desktop: '', tablet: '', mobile: '' } },
		...extra
	}
});

const sample = (labels) => labels.map((label, i) => ({ label, value: `option-${i + 1}`, selected: false }));

export const variations = [
	field('email', __('Email Field', 'b-blocks'), __('Email', 'b-blocks'), 'email', 'you@example.com'),
	field('tel', __('Phone Field', 'b-blocks'), __('Phone', 'b-blocks'), 'phone', '+1 555 123 4567'),
	field('number', __('Number Field', 'b-blocks'), __('Number', 'b-blocks'), 'number'),
	field('url', __('Website Field', 'b-blocks'), __('Website', 'b-blocks'), 'website', 'https://'),
	field('textarea', __('Message Field', 'b-blocks'), __('Message', 'b-blocks'), 'message', __('Write your message…', 'b-blocks')),
	field('select', __('Dropdown', 'b-blocks'), __('Choose one', 'b-blocks'), 'choice', '', { choices: sample([__('Option 1', 'b-blocks'), __('Option 2', 'b-blocks'), __('Option 3', 'b-blocks')]) }),
	field('radio', __('Radio Buttons', 'b-blocks'), __('Choose one', 'b-blocks'), 'choice', '', { choices: sample([__('Option 1', 'b-blocks'), __('Option 2', 'b-blocks'), __('Option 3', 'b-blocks')]) }),
	field('checkbox', __('Checkboxes', 'b-blocks'), __('Choose any', 'b-blocks'), 'choices', '', { choices: sample([__('Option 1', 'b-blocks'), __('Option 2', 'b-blocks'), __('Option 3', 'b-blocks')]), options: { isLabel: true, isRequired: false, isIcon: true, isShowRequiredIcon: true } }),
	field('consent', __('Consent', 'b-blocks'), __('I agree to the privacy policy.', 'b-blocks'), 'consent', '', { typeOptions: { consent: { text: __('I agree to the privacy policy.', 'b-blocks') } } }),
	field('date', __('Date Field', 'b-blocks'), __('Date', 'b-blocks'), 'date'),
	field('time', __('Time Field', 'b-blocks'), __('Time', 'b-blocks'), 'time'),
	field('datetime', __('Date & Time Field', 'b-blocks'), __('Date & time', 'b-blocks'), 'datetime'),
	field('range', __('Range Slider', 'b-blocks'), __('Amount', 'b-blocks'), 'amount', '', { typeOptions: { range: { min: '0', max: '100', step: '1', showValue: 'above' } } }),
	field('hidden', __('Hidden Field', 'b-blocks'), __('Hidden', 'b-blocks'), 'hidden_field', '', { options: { isLabel: false, isRequired: false, isIcon: false, isShowRequiredIcon: false } })
];
