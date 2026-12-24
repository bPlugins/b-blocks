import { __ } from '@wordpress/i18n';
import { Flex, Notice, PanelBody, SelectControl, TextControl, TextareaControl, ToggleControl, __experimentalNumberControl as NumberControl } from '@wordpress/components';

import { Device } from '../../../../../../../bpl-tools/Components';
import ChoicesEditor from './ChoicesEditor';
import { leadFormTypes } from '../../../../utils/options';

const titles = {
	text: __('Text Options', 'b-blocks'),
	email: __('Email Options', 'b-blocks'),
	url: __('URL Options', 'b-blocks'),
	tel: __('Phone Options', 'b-blocks'),
	number: __('Number Options', 'b-blocks'),
	textarea: __('Textarea Options', 'b-blocks'),
	hidden: __('Hidden Field Options', 'b-blocks'),
	select: __('Dropdown Options', 'b-blocks'),
	radio: __('Radio Options', 'b-blocks'),
	checkbox: __('Checkbox Options', 'b-blocks'),
	consent: __('Consent Options', 'b-blocks'),
	date: __('Date Options', 'b-blocks'),
	time: __('Time Options', 'b-blocks'),
	datetime: __('Date & Time Options', 'b-blocks'),
	range: __('Range Options', 'b-blocks')
};

const layoutOptions = [
	{ label: __('Default', 'b-blocks'), value: '' },
	{ label: __('Vertical', 'b-blocks'), value: 'vertical' },
	{ label: __('Horizontal', 'b-blocks'), value: 'horizontal' },
	{ label: __('2 columns', 'b-blocks'), value: '2' },
	{ label: __('3 columns', 'b-blocks'), value: '3' },
	{ label: __('4 columns', 'b-blocks'), value: '4' }
];

// One panel per type with only the options that type uses. Values are stored under
// typeOptions[type], so switching a field to another type and back keeps them.
const TypeOptions = ({ attributes, setAttributes, device, formType, siblingNames = [] }) => {
	const { inputField = {}, typeOptions = {} } = attributes;
	const { type } = inputField;
	const o = typeOptions?.[type] || {};
	// Plain objects, not updateObj: in the editor the empty default of typeOptions arrives as [] (PHP turns block.json's {}
	// into an empty array), and a key set on an array is dropped when the block is saved.
	const set = (key, val) => setAttributes({ typeOptions: { ...typeOptions, [type]: { ...o, [key]: val } } });
	const isLead = leadFormTypes.includes(formType);

	if (!titles[type] || 'password' === type) return null;

	const text = (key, label, help, props = {}) => <TextControl className='bPlMT10' label={label} help={help} value={o[key] ?? ''} onChange={(val) => set(key, val)} {...props} />;
	const number = (key, label, props = {}) => <NumberControl className='bPlMT10' label={label} value={o[key] ?? ''} onChange={(val) => set(key, val ?? '')} {...props} />;
	const toggle = (key, label, help) => <ToggleControl className='bPlMT10' label={label} help={help} checked={!!o[key]} onChange={(val) => set(key, val)} />;
	const dateLimits = (withTime) => ['min', 'max'].map((which) => <div key={which}>
		<SelectControl className='bPlMT10' labelPosition='edge' label={'min' === which ? __('Earliest', 'b-blocks') : __('Latest', 'b-blocks')} value={o[`${which}Mode`] || ''} onChange={(val) => set(`${which}Mode`, val)} options={[
			{ label: __('No limit', 'b-blocks'), value: '' },
			{ label: __('Fixed', 'b-blocks'), value: 'fixed' },
			{ label: __('Relative to today', 'b-blocks'), value: 'today' }
		]} />
		{'fixed' === o[`${which}Mode`] && text(which, '', '', { type: withTime ? 'datetime-local' : 'date' })}
		{'today' === o[`${which}Mode`] && number(`${which}Days`, __('Days from today (negative = past)', 'b-blocks'))}
	</div>);
	const layout = <>
		<Flex className='bPlMT10' align='center'><span>{__('Layout', 'b-blocks')}</span><Device /></Flex>
		<SelectControl value={o.layout?.[device] || ''} options={layoutOptions} onChange={(val) => set('layout', { ...(o.layout || {}), [device]: val })} />
	</>;

	return <PanelBody className='bPlPanelBody'
		// title={titles[type]}
		title='demo title'
		initialOpen={false}>
		{'text' === type && <>
			{number('minLength', __('Minimum length', 'b-blocks'), { min: 0 })}
			{number('maxLength', __('Maximum length', 'b-blocks'), { min: 0 })}
			{text('pattern', __('Pattern (regular expression)', 'b-blocks'), __('The whole value must match, for example [A-Z]{2}[0-9]{4}', 'b-blocks'))}
		</>}

		{'email' === type && <>
			<SelectControl className='bPlMT10' label={__('Must match field', 'b-blocks')} help={__('Use this on a "Confirm email" field.', 'b-blocks')} value={o.confirmOf || ''} onChange={(val) => set('confirmOf', val)} options={[{ label: __('None', 'b-blocks'), value: '' }, ...siblingNames.map((n) => ({ label: n, value: n }))]} />
			<TextareaControl className='bPlMT10' label={__('Allowed domains', 'b-blocks')} help={__('One per line. Empty allows every domain.', 'b-blocks')} value={o.allowedDomains || ''} onChange={(val) => set('allowedDomains', val)} rows={2} />
			<TextareaControl className='bPlMT10' label={__('Blocked domains', 'b-blocks')} help={__('One per line.', 'b-blocks')} value={o.blockedDomains || ''} onChange={(val) => set('blockedDomains', val)} rows={2} />
		</>}

		{'url' === type && toggle('httpsOnly', __('Require https://', 'b-blocks'))}

		{'tel' === type && <>
			{number('minLength', __('Minimum digits', 'b-blocks'), { min: 0 })}
			{number('maxLength', __('Maximum digits', 'b-blocks'), { min: 0 })}
			{text('pattern', __('Pattern (regular expression)', 'b-blocks'), __('Optional. Checked against the value as typed.', 'b-blocks'))}
		</>}

		{('number' === type || 'range' === type) && <>
			{text('min', __('Minimum', 'b-blocks'), '', { type: 'number', placeholder: 'range' === type ? '0' : '' })}
			{text('max', __('Maximum', 'b-blocks'), '', { type: 'number', placeholder: 'range' === type ? '100' : '' })}
			{text('step', __('Step', 'b-blocks'), '', { type: 'number', placeholder: 'range' === type ? '1' : '' })}
			{('number' === type || o.showValue) && <>
				{text('prefix', __('Prefix', 'b-blocks'), __('Shown before the value, for example $', 'b-blocks'))}
				{text('suffix', __('Suffix', 'b-blocks'), __('Shown after the value, for example kg', 'b-blocks'))}
			</>}
			{'range' === type && <SelectControl className='bPlMT10' labelPosition='edge' label={__('Show value', 'b-blocks')} value={o.showValue || ''} onChange={(val) => set('showValue', val)} options={[
				{ label: __('Off', 'b-blocks'), value: '' },
				{ label: __('Above', 'b-blocks'), value: 'above' },
				{ label: __('Bubble', 'b-blocks'), value: 'bubble' }
			]} />}
		</>}

		{'textarea' === type && <>
			{number('rows', __('Rows', 'b-blocks'), { min: 1, placeholder: '4' })}
			{number('minLength', __('Minimum length', 'b-blocks'), { min: 0 })}
			{number('maxLength', __('Maximum length', 'b-blocks'), { min: 0 })}
			{toggle('counter', __('Character counter', 'b-blocks'))}
			<SelectControl className='bPlMT10' labelPosition='edge' label={__('Resize', 'b-blocks')} value={o.resize || ''} onChange={(val) => set('resize', val)} options={[
				{ label: __('Default', 'b-blocks'), value: '' },
				{ label: __('None', 'b-blocks'), value: 'none' },
				{ label: __('Vertical', 'b-blocks'), value: 'vertical' },
				{ label: __('Both', 'b-blocks'), value: 'both' }
			]} />
			{toggle('autoGrow', __('Grow with content', 'b-blocks'))}
		</>}

		{'hidden' === type && <>
			<SelectControl className='bPlMT10' label={__('Value source', 'b-blocks')} value={o.source || 'static'} onChange={(val) => set('source', val)} options={[
				{ label: __('Static value (Default Value)', 'b-blocks'), value: 'static' },
				...(isLead ? [
					{ label: __('Current page URL', 'b-blocks'), value: 'pageUrl' },
					{ label: __('Page title', 'b-blocks'), value: 'pageTitle' },
					{ label: __('Post ID', 'b-blocks'), value: 'postId' },
					{ label: __('URL query parameter', 'b-blocks'), value: 'query' },
					{ label: __('Referrer', 'b-blocks'), value: 'referrer' },
					{ label: __('Logged-in user email', 'b-blocks'), value: 'userEmail' },
					{ label: __('Logged-in user name', 'b-blocks'), value: 'userName' },
					{ label: __('Submit date', 'b-blocks'), value: 'date' }
				] : [])
			]} help={isLead ? '' : __('Login and Register forms only support a static value.', 'b-blocks')} />
			{'query' === o.source && text('query', __('Parameter name', 'b-blocks'), __('For example utm_source', 'b-blocks'))}
		</>}

		{['select', 'radio', 'checkbox'].includes(type) && <ChoicesEditor attributes={attributes} setAttributes={setAttributes} multiple={'checkbox' === type || ('select' === type && !!o.multiple)} />}

		{'select' === type && <>
			{!(isLead && o.multiple) && text('placeholder', __('Placeholder option', 'b-blocks'), '', { placeholder: __('Select…', 'b-blocks') })}
			{isLead && toggle('multiple', __('Allow multiple', 'b-blocks'))}
			{isLead && o.multiple && number('maxSelect', __('Maximum selections', 'b-blocks'), { min: 1 })}
		</>}

		{'radio' === type && <>
			{layout}
			{toggle('buttonStyle', __('Button style', 'b-blocks'))}
			{toggle('other', __('"Other" choice with text box', 'b-blocks'))}
			{o.other && text('otherLabel', __('"Other" label', 'b-blocks'), '', { placeholder: __('Other', 'b-blocks') })}
		</>}

		{'checkbox' === type && <>
			{layout}
			{toggle('buttonStyle', __('Button style', 'b-blocks'))}
			{number('minSelect', __('Minimum selections', 'b-blocks'), { min: 0 })}
			{number('maxSelect', __('Maximum selections', 'b-blocks'), { min: 1 })}
		</>}

		{'consent' === type && <TextareaControl className='bPlMT10' label={__('Consent text', 'b-blocks')} help={__('Links, bold and italic are allowed, for example <a href="/privacy">Privacy Policy</a>. The box is never checked by default.', 'b-blocks')} value={o.text || ''} onChange={(val) => set('text', val)} rows={3} />}

		{'date' === type && <>
			{dateLimits(false)}
			{toggle('defaultToday', __('Default to today', 'b-blocks'))}
		</>}

		{'datetime' === type && dateLimits(true)}

		{'time' === type && <>
			{text('min', __('Earliest', 'b-blocks'), '', { type: 'time' })}
			{text('max', __('Latest', 'b-blocks'), '', { type: 'time' })}
			{number('step', __('Step (minutes)', 'b-blocks'), { min: 1 })}
		</>}
		{'text' === type && <Notice className='bPlMT20' status='info' isDismissible={false}>
			{__('Input mask and Custom mask are Pro options.', 'b-blocks')}
		</Notice>}
	</PanelBody>;
};
export default TypeOptions;
