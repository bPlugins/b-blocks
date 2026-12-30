import { __, sprintf } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { PanelRow, SelectControl, ToggleControl, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { Label, ColorControl, Device, MediaArea } from '../../../../../../../bpl-tools/Components';

import { updateData } from '../../../../../../../bpl-tools/utils/functions';

import { shapedOptions } from '../../../../utils/options';

const ShapePanel = ({ labelPrefix, shape, setAttributes, uploadSvg, type, color, width = {}, height = {}, isUpload, isFlip, isFront, name, device }) => {

	return <>
		<ToggleControl className='bPlMT15' label={/* translators: %s: shape position, Top or Bottom */ sprintf(__('%s Upload Shape', 'b-blocks'), labelPrefix)} checked={isUpload} onChange={val => setAttributes({ shape: updateData(shape, val, name, 'isUpload') })} />

		{isUpload ? <MediaArea
			className='bPlMT20'
			value={uploadSvg}
			types='image/svg+xml'
			onChange={({ id, url, alt, title }) => setAttributes({ shape: updateData(shape, { id, url, alt, title }, name, 'uploadSvg') })}
			height='100%'
			width='100%'
		/> : <SelectControl
			className='bPlMT20'
			label={/* translators: %s: shape position, Top or Bottom */ sprintf(__('%s Shape Type', 'b-blocks'), labelPrefix)}
			value={type}
			options={shapedOptions}
			onChange={val => setAttributes({ shape: updateData(shape, val, name, 'type') })}
		/>}

		<PanelRow className='bPlMT20'>
			<Label className=''>{/* translators: %s: shape position, Top or Bottom */ sprintf(__('%s Shape Width:', 'b-blocks'), labelPrefix)}</Label>
			<Device />
		</PanelRow>
		<UnitControl
			value={width[device]}
			onChange={val => setAttributes({ shape: updateData(shape, val, name, 'width', device) })}
			beforeIcon='grid-view'
			step={1}
		/>

		<PanelRow className='bPlMT20'>
			<Label className=''>{/* translators: %s: shape position, Top or Bottom */ sprintf(__('%s Shape Height:', 'b-blocks'), labelPrefix)}</Label>
			<Device />
		</PanelRow>
		<UnitControl
			value={height[device]}
			onChange={val => setAttributes({ shape: updateData(shape, val, name, 'height', device) })}
			beforeIcon='grid-view'
		/>

		<ColorControl
			className='bPlMT20'
			label={/* translators: %s: shape position, Top or Bottom */ sprintf(__('%s Shape Color', 'b-blocks'), labelPrefix)}
			value={color}
			onChange={val => setAttributes({ shape: updateData(shape, val, name, 'color') })}
			defaultColor='#000'
		/>

		<ToggleControl
			className='bPlMT20'
			label={__('Flip', 'b-blocks')}
			checked={isFlip}
			onChange={val => setAttributes({ shape: updateData(shape, val, name, 'isFlip') })}
		/>

		<ToggleControl
			className='bPlMT10'
			label={__('Bring to Front', 'b-blocks')}
			checked={isFront}
			onChange={val => setAttributes({ shape: updateData(shape, val, name, 'isFront') })}
		/>
	</>
}
export default withSelect((select) => {
	return {
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop'
	}
})(ShapePanel);