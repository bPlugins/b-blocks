import { PanelBody, __experimentalUnitControl as UnitControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { ColorControl, Typography } from '../../../../../../../bpl-tools/Components';

// Styles of the elements the newer types add: help text, choices, counter, range slider.
const ExtraStyles = ({ attributes, updateObj }) => {
	const { inputField = {}, fieldStyles = {}, fieldOptions = {}, typeOptions = {} } = attributes;
	const { type } = inputField;
	const { help = {}, choice = {}, counter = {}, range = {} } = fieldStyles;
	const isChoice = ['radio', 'checkbox', 'consent'].includes(type);

	if (!fieldOptions.helpText && !isChoice && !('textarea' === type && typeOptions?.textarea?.counter) && 'range' !== type) return null;

	return <PanelBody title={__('More Styles', 'b-blocks')} className='bPlPanelBody' initialOpen={false}>
		{fieldOptions.helpText && <>
			<ColorControl label={__('Help Text Color', 'b-blocks')} value={help.color} onChange={(val) => updateObj('fieldStyles', val, 'help', 'color')} />
			<Typography label={__('Help Text Typography', 'b-blocks')} value={Array.isArray(help.typo) ? {} : help.typo || {}} onChange={(val) => updateObj('fieldStyles', val, 'help', 'typo')} />
		</>}
		{isChoice && <>
			<ColorControl label={__('Choice Text Color', 'b-blocks')} value={choice.color} onChange={(val) => updateObj('fieldStyles', val, 'choice', 'color')} />
			<ColorControl label={__('Checked Color', 'b-blocks')} value={choice.accent} onChange={(val) => updateObj('fieldStyles', val, 'choice', 'accent')} />
			{'consent' !== type && <UnitControl className='bPlMT10' label={__('Gap Between Choices', 'b-blocks')} labelPosition='edge' value={choice.gap} onChange={(val) => updateObj('fieldStyles', val, 'choice', 'gap')} />}
			<Typography label={__('Choice Typography', 'b-blocks')} value={Array.isArray(choice.typo) ? {} : choice.typo || {}} onChange={(val) => updateObj('fieldStyles', val, 'choice', 'typo')} />
		</>}
		{'textarea' === type && typeOptions?.textarea?.counter && <ColorControl label={__('Counter Color', 'b-blocks')} value={counter.color} onChange={(val) => updateObj('fieldStyles', val, 'counter', 'color')} />}
		{'range' === type && <>
			<ColorControl label={__('Track Color', 'b-blocks')} value={range.track} onChange={(val) => updateObj('fieldStyles', val, 'range', 'track')} />
			<ColorControl label={__('Thumb Color', 'b-blocks')} value={range.thumb} onChange={(val) => updateObj('fieldStyles', val, 'range', 'thumb')} />
		</>}
	</PanelBody>;
};
export default ExtraStyles;
