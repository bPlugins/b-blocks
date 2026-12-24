import { __ } from '@wordpress/i18n';
import { Flex, PanelBody, SelectControl, TextControl, TextareaControl, ToggleControl } from '@wordpress/components';
import { Device } from '../../../../../../../bpl-tools/Components';
import { leadFormTypes, textLikeTypes } from '../../../../utils/options';

const autocompleteOptions = [
	{ label: __('Browser default', 'b-blocks'), value: '' },
	{ label: __('Off', 'b-blocks'), value: 'off' },
	{ label: __('Full name', 'b-blocks'), value: 'name' },
	{ label: __('First name', 'b-blocks'), value: 'given-name' },
	{ label: __('Last name', 'b-blocks'), value: 'family-name' },
	{ label: __('Email', 'b-blocks'), value: 'email' },
	{ label: __('Phone', 'b-blocks'), value: 'tel' },
	{ label: __('Organization', 'b-blocks'), value: 'organization' },
	{ label: __('Street address', 'b-blocks'), value: 'street-address' },
	{ label: __('Postal code', 'b-blocks'), value: 'postal-code' },
	{ label: __('Country', 'b-blocks'), value: 'country-name' },
	{ label: __('Website', 'b-blocks'), value: 'url' }
];

const widthOptions = [
	{ label: __('Default (full)', 'b-blocks'), value: '' },
	{ label: '100%', value: '100' },
	{ label: '75%', value: '75' },
	{ label: '66%', value: '66' },
	{ label: '50%', value: '50' },
	{ label: '33%', value: '33' },
	{ label: '25%', value: '25' }
];

// Options every type shares (help text, autocomplete, read-only, column width).
const FieldOptions = ({ attributes, updateObj, device, formType }) => {
	const { inputField = {}, fieldOptions = {}, typeOptions = {} } = attributes;
	const { type } = inputField;
	const { helpText = '', autocomplete = '', readOnly = false, width = {} } = fieldOptions;
	const isCustomAutocomplete = '' !== autocomplete && !autocompleteOptions.some((o) => o.value === autocomplete);

	if ('hidden' === type) return null;

	return <PanelBody className='bPlPanelBody' title={__('Field Options', 'b-blocks')} initialOpen={false}>
		<TextareaControl label={__('Help text', 'b-blocks')} help={__('Shown below the field. Links are allowed.', 'b-blocks')} value={helpText} onChange={(val) => updateObj('fieldOptions', val, 'helpText')} rows={2} />

		{textLikeTypes.includes(type) && 'password' !== type && <>
			<SelectControl className='bPlMT10' label={__('Autocomplete', 'b-blocks')} value={isCustomAutocomplete ? 'custom' : autocomplete} onChange={(val) => updateObj('fieldOptions', 'custom' === val ? 'on' : val, 'autocomplete')} options={[...autocompleteOptions, { label: __('Custom', 'b-blocks'), value: 'custom' }]} />
			{isCustomAutocomplete && <TextControl label={__('Autocomplete token', 'b-blocks')} value={autocomplete} onChange={(val) => updateObj('fieldOptions', val, 'autocomplete')} />}
		</>}

		{/* Read-only needs a value the visitor can't change: not for a password, a Date & Time (no default) or a Date without "Default to today". A saved one stays so it can be turned off. */}
		{(textLikeTypes.includes(type) || ['textarea', 'date', 'time', 'datetime'].includes(type)) && (readOnly || !['password', 'datetime', 'date'].includes(type) || ('date' === type && typeOptions?.date?.defaultToday)) && <ToggleControl className='bPlMT10' label={__('Read-only', 'b-blocks')} checked={readOnly} onChange={(val) => updateObj('fieldOptions', val, 'readOnly')} />}

		{leadFormTypes.includes(formType) && <>
			<Flex className='bPlMT10' align='center'><span>{__('Column width', 'b-blocks')}</span><Device /></Flex>
			<SelectControl value={width?.[device] || ''} options={widthOptions} onChange={(val) => updateObj('fieldOptions', val, 'width', device)} help={__('Fields with widths that add up to 100% sit on one row.', 'b-blocks')} />
		</>}
	</PanelBody>;
};
export default FieldOptions;
