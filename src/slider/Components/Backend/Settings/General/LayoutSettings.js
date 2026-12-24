import { __ } from '@wordpress/i18n';
import { PanelBody, PanelRow, RangeControl, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { Label, Device } from '../../../../../../../bpl-tools/Components';
import { pxUnit, perUnit, emUnit, vhUnit } from '../../../../../../../bpl-tools/utils/options';

const LayoutSettings = ({ attributes, setAttributes, device }) => {
	const { columns, columnGap, sliderWidth, sliderHeight } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Layout Settings', 'b-blocks')} initialOpen={false}>
		<PanelRow>
			<Label className='bPlMB5'>{__('Columns:', 'b-blocks')}</Label>
			<Device />
		</PanelRow>
		<RangeControl value={columns?.[device]} onChange={val => setAttributes({ columns: { ...columns, [device]: val } })} min={1} max={6} step={1} beforeIcon='grid-view' />

		<Label>{__('Column Gap:', 'b-blocks')}</Label>
		<RangeControl value={columnGap} onChange={val => setAttributes({ columnGap: val })} min={0} max={250} step={1} beforeIcon='arrow-right-alt' />

		<UnitControl className='bPlMT20' label={__('Width:', 'b-blocks')} labelPosition='left' value={sliderWidth} onChange={val => setAttributes({ sliderWidth: val })} units={[pxUnit(), perUnit(), emUnit()]} />

		<UnitControl className='bPlMT20' label={__('Height:', 'b-blocks')} labelPosition='left' value={sliderHeight} onChange={val => setAttributes({ sliderHeight: val })} units={[pxUnit(), emUnit(), vhUnit()]} />
	</PanelBody>;
};
export default LayoutSettings;
