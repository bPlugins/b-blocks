// Values the page scripts (view.js) need from the Input Field options: no labels and no @wordpress/* package.
// options.js re-exports all of them.

// The four types every saved field can have. They keep their original markup (InputField.js).
export const legacyTypes = ['text', 'email', 'password', 'url'];

// Form types that use the Contact & Lead path (REST submit). Login and Register keep theirs.
export const leadFormTypes = ['contact', 'newsletter', 'custom'];

// Built-in messages when `fieldMessages[rule]` is empty. %s is replaced with the limit. English is the fallback.
export const ruleDefaults = {
	missing: 'This field is required.',
	invalid: 'Please enter a valid value.',
	minLength: 'Please enter at least %s characters.',
	maxLength: 'Please enter no more than %s characters.',
	pattern: 'Please match the requested format.',
	match: 'The values do not match.',
	domain: 'This email domain is not allowed.',
	min: 'The value must be %s or more.',
	max: 'The value must be %s or less.',
	step: 'Please enter a valid step value.',
	minSelect: 'Please select at least %s options.',
	maxSelect: 'Please select no more than %s options.',
	// Translated by PHP (RegisterBlocks.php formText() 'rules', window.bBlocksFormText).
	...(window.bBlocksFormText?.rules || {})
};
