import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

import { Background } from '../../../../../../../bpl-tools/Components';
import { SpaceControl } from '../../../../../../../bpl-tools/Components/Deprecated';

const SliderStyle = ({ attributes, setAttributes }) => {
	const { sliderBG, sliderPadding } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Slider', 'b-blocks')}>
		<Background label={__('Background', 'b-blocks')} value={sliderBG} onChange={val => setAttributes({ sliderBG: val })} defaults={{ color: '#0000' }} />

		<SpaceControl className='bPlMT20' label={__('Padding:', 'b-blocks')} value={sliderPadding} onChange={val => setAttributes({ sliderPadding: val })} defaults={{ vertical: '0px', horizontal: '0px' }} />
	</PanelBody>;
};
export default SliderStyle;
