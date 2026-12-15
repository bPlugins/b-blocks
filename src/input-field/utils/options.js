import { __ } from '@wordpress/i18n';
// Values the page also needs live in constants.js (no labels, no @wordpress/*): re-exported so editor imports stay as they are.
export { legacyTypes, leadFormTypes, ruleDefaults } from './constants';

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') }
];

export const inputType = [
	{ label: __('Text', 'b-blocks'), value: 'text' },
	{ label: __('Email', 'b-blocks'), value: 'email' },
	{ label: __('Password', 'b-blocks'), value: 'password' },
	{ label: __('URL', 'b-blocks'), value: 'url' }
]

// Grouped list for the Field Type select. `pro` types arrive in a later phase.
export const typeGroups = [
	{
		label: __('Basic', 'b-blocks'), types: [
			{ label: __('Text', 'b-blocks'), value: 'text' },
			{ label: __('Email', 'b-blocks'), value: 'email' },
			{ label: __('Phone', 'b-blocks'), value: 'tel' },
			{ label: __('Number', 'b-blocks'), value: 'number' },
			{ label: __('URL', 'b-blocks'), value: 'url' },
			{ label: __('Textarea', 'b-blocks'), value: 'textarea' },
			{ label: __('Password', 'b-blocks'), value: 'password' },
			{ label: __('Hidden', 'b-blocks'), value: 'hidden' }
		]
	},
	{
		label: __('Choice', 'b-blocks'), types: [
			{ label: __('Dropdown', 'b-blocks'), value: 'select' },
			{ label: __('Radio Buttons', 'b-blocks'), value: 'radio' },
			{ label: __('Checkboxes', 'b-blocks'), value: 'checkbox' },
			{ label: __('Consent', 'b-blocks'), value: 'consent' }
		]
	},
	{
		label: __('Date & Time', 'b-blocks'), types: [
			{ label: __('Date', 'b-blocks'), value: 'date' },
			{ label: __('Time', 'b-blocks'), value: 'time' },
			{ label: __('Date & Time', 'b-blocks'), value: 'datetime' }
		]
	},
	{
		label: __('Advanced', 'b-blocks'), types: [
			{ label: __('Range Slider', 'b-blocks'), value: 'range' }
		]
	}
];

// Types that render an <input> with placeholder and icon support.
export const textLikeTypes = ['text', 'email', 'password', 'url', 'tel', 'number'];

// Types whose value is chosen from `choices`.
export const choiceTypes = ['select', 'radio', 'checkbox'];

// Type -> rule names the Validation Message panel shows (keys of `fieldMessages`).
export const typeRules = {
	text: ['minLength', 'maxLength', 'pattern'],
	email: ['match', 'domain'],
	url: ['invalid'],
	tel: ['invalid', 'minLength', 'maxLength', 'pattern'],
	number: ['invalid', 'min', 'max', 'step'],
	textarea: ['minLength', 'maxLength'],
	select: ['invalid', 'maxSelect'],
	radio: ['invalid'],
	checkbox: ['invalid', 'minSelect', 'maxSelect'],
	date: ['invalid', 'min', 'max'],
	time: ['invalid', 'min', 'max', 'step'],
	datetime: ['invalid', 'min', 'max'],
	range: ['invalid', 'min', 'max', 'step']
};

export const ruleLabels = {
	missing: __('Required message', 'b-blocks'),
	invalid: __('Invalid value message', 'b-blocks'),
	minLength: __('Too short message', 'b-blocks'),
	maxLength: __('Too long message', 'b-blocks'),
	pattern: __('Pattern mismatch message', 'b-blocks'),
	match: __('Does not match message', 'b-blocks'),
	domain: __('Domain not allowed message', 'b-blocks'),
	min: __('Below minimum message', 'b-blocks'),
	max: __('Above maximum message', 'b-blocks'),
	step: __('Wrong step message', 'b-blocks'),
	minSelect: __('Too few selected message', 'b-blocks'),
	maxSelect: __('Too many selected message', 'b-blocks')
};
