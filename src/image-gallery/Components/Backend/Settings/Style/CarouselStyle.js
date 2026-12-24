import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOption as ToggleGroupControlOption } from '@wordpress/components';

import { ColorControl } from '../../../../../../../bpl-tools/Components';

// Carousel and Slider (Style tab): arrow size and colours (normal, hover; the autoplay button takes the same colours), dot
// size and colours, and the border of the Slider's marked thumbnail.
const CarouselStyle = ({ attributes, setAttributes }) => {
	const { layout = '', carouselStyle = {} } = attributes;
	const [state, setState] = useState('normal');
	// One line per change, in place of the same spread in every control below.
	const setStyle = (key, val) => setAttributes({ carouselStyle: { ...carouselStyle, [key]: val } });
	const isHover = 'hover' === state;

	return <PanelBody className='bPlPanelBody' title={'slider' === layout ? __('Slider', 'b-blocks') : __('Carousel', 'b-blocks')} initialOpen={false}>
		<RangeControl label={__('Arrow Size (px)', 'b-blocks')} value={carouselStyle?.arrowSize} onChange={val => setStyle('arrowSize', val)} min={24} max={80} step={1} allowReset initialPosition={40} __next40pxDefaultSize __nextHasNoMarginBottom />

		<ToggleGroupControl className='bPlMT20' __next40pxDefaultSize __nextHasNoMarginBottom isBlock label={__('State', 'b-blocks')} hideLabelFromVision value={state} onChange={val => setState(val || 'normal')}>
			<ToggleGroupControlOption label={__('Normal', 'b-blocks')} value='normal' />
			<ToggleGroupControlOption label={__('Hover', 'b-blocks')} value='hover' />
		</ToggleGroupControl>
		<ColorControl key={`arrow-color-${state}`} className='bPlMT10' label={__('Arrow Color:', 'b-blocks')} value={isHover ? carouselStyle?.arrowHoverColor : carouselStyle?.arrowColor} onChange={val => setStyle(isHover ? 'arrowHoverColor' : 'arrowColor', val)} />
		<ColorControl key={`arrow-bg-${state}`} className='bPlMT10' label={__('Arrow Background:', 'b-blocks')} value={isHover ? carouselStyle?.arrowHoverBg : carouselStyle?.arrowBg} onChange={val => setStyle(isHover ? 'arrowHoverBg' : 'arrowBg', val)} />

		<RangeControl className='bPlMT20' label={__('Dot Size (px)', 'b-blocks')} value={carouselStyle?.dotSize} onChange={val => setStyle('dotSize', val)} min={6} max={24} step={1} allowReset initialPosition={10} __next40pxDefaultSize __nextHasNoMarginBottom />
		<ColorControl className='bPlMT10' label={__('Dot Color:', 'b-blocks')} value={carouselStyle?.dotColor} onChange={val => setStyle('dotColor', val)} />
		<ColorControl className='bPlMT10' label={__('Active Dot Color:', 'b-blocks')} value={carouselStyle?.dotActiveColor} onChange={val => setStyle('dotActiveColor', val)} />

		{'slider' === layout && <ColorControl className='bPlMT10' label={__('Shown Thumbnail Border:', 'b-blocks')} value={carouselStyle?.thumbColor} onChange={val => setStyle('thumbColor', val)} />}
	</PanelBody>;
};
export default CarouselStyle;
