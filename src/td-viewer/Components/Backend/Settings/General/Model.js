import { __ } from '@wordpress/i18n';
import { PanelBody, PanelRow, ToggleControl, SelectControl, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { Label, InlineDetailMediaUpload } from '../../../../../../../bpl-tools/Components';
import { pxUnit, perUnit, emUnit } from '../../../../../../../bpl-tools/utils/options';
import { loadingTypes } from '../../../../utils/options';

const Model = ({ attributes, setAttributes }) => {
	const { model, width, height, isTouchMove, isZoom, loadingType } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('3D Model Settings', 'b-blocks')}>
		<Label className=''>{__('Model:', 'b-blocks')}</Label>
		<InlineDetailMediaUpload types={['model/gltf-binary', 'model/gltf+json']} value={model} onChange={val => setAttributes({ model: val, animationName: '', variantName: '' })} placeholder={__('Enter Model URL', 'b-blocks')} />

		<UnitControl className='bPlMT20' label={__('Width:', 'b-blocks')} labelPosition='left' value={width} onChange={val => setAttributes({ width: val })} units={[pxUnit(), perUnit(), emUnit()]} />
		<small>{__('Keep width 0, to auto width.', 'b-blocks')}</small>

		<UnitControl className='bPlMT20' label={__('Height:', 'b-blocks')} labelPosition='left' value={height} onChange={val => setAttributes({ height: val })} units={[pxUnit(), perUnit(), emUnit()]} />
		<small>{__('Keep height 0, to 350px height.', 'b-blocks')}</small>

		<ToggleControl className='bPlMT20' label={__('Controls via mouse/touch', 'b-blocks')} checked={isTouchMove} onChange={val => setAttributes({ isTouchMove: val })} />

		{isTouchMove && <>
			<ToggleControl className='bPlMT20' label={__('Zoom', 'b-blocks')} checked={isZoom} onChange={val => setAttributes({ isZoom: val })} />
			<small>{__("Enable 'Controls via mouse/touch' to work Zoom!", 'b-blocks')}</small>
		</>}

		<PanelRow className='bPlMT20'>
			<Label className=''>{__('Loading Type:', 'b-blocks')}</Label>
			<SelectControl value={loadingType} onChange={val => setAttributes({ loadingType: val })} options={loadingTypes} />
		</PanelRow>
	</PanelBody>;
};
export default Model;
