import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';

import { Label } from '../../../../../../../bpl-tools/Components';

const BasicOptions = ({ attributes, setAttributes }) => {
	const { isLoop, isTouchMove, speed } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Basic Options', 'b-blocks')}>
		<ToggleControl label={__('Enable Loop', 'b-blocks')} checked={isLoop} onChange={val => setAttributes({ isLoop: val })} />

		<ToggleControl className='bPlMT10' label={__('Enable Touch Move', 'b-blocks')} checked={isTouchMove} onChange={val => setAttributes({ isTouchMove: val })} />
		<small>{__('Switch slide with grab in anywhere in slide', 'b-blocks')}</small>
		<small>{__('Touch Move will not work in backend', 'b-blocks')}</small>

		<Label>{__('Speed (s):', 'b-blocks')}</Label>
		<RangeControl value={speed} onChange={val => setAttributes({ speed: val })} min={0} max={10} step={.05} />
		<small>{__('Smaller speed value will be slide faster', 'b-blocks')}</small>
	</PanelBody>;
};
export default BasicOptions;
