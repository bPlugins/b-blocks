import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';

const Carousel = ({ attributes, setAttributes }) => {
	const { layout = '', carousel = {} } = attributes;
	// One line per change, in place of the same spread in every control below.
	const setOption = (key, val) => setAttributes({ carousel: { ...carousel, [key]: val } });
	const isAutoplay = carousel?.isAutoplay ?? false;

	return <PanelBody className='bPlPanelBody' title={'slider' === layout ? __('Slider', 'b-blocks') : __('Carousel', 'b-blocks')} initialOpen={false}>
		<ToggleControl className='bPlMB10' label={__('Autoplay', 'b-blocks')} checked={isAutoplay} onChange={val => setOption('isAutoplay', val)} help={__('Only on the page; off for visitors who ask for reduced motion.', 'b-blocks')} __nextHasNoMarginBottom />

		{isAutoplay && <>
			<RangeControl className='bPlMT10' label={__('Delay (ms)', 'b-blocks')} value={carousel?.delay ?? 3000} onChange={val => setOption('delay', val)} min={1000} max={10000} step={500} allowReset resetFallbackValue={3000} __next40pxDefaultSize __nextHasNoMarginBottom />

			<ToggleControl className='bPlMT10 bPlMB10' label={__('Pause on hover', 'b-blocks')} checked={carousel?.isPauseOnHover ?? true} onChange={val => setOption('isPauseOnHover', val)} __nextHasNoMarginBottom />
		</>}

		<ToggleControl className='bPlMB10' label={__('Loop', 'b-blocks')} checked={carousel?.isLoop ?? false} onChange={val => setOption('isLoop', val)} __nextHasNoMarginBottom />

		<RangeControl className='bPlMT10' label={__('Speed (ms)', 'b-blocks')} value={carousel?.speed ?? 500} onChange={val => setOption('speed', val)} min={0} max={3000} step={100} allowReset resetFallbackValue={500} __next40pxDefaultSize __nextHasNoMarginBottom />

		<ToggleControl className='bPlMT10 bPlMB10' label={__('Arrows', 'b-blocks')} checked={carousel?.isArrows ?? true} onChange={val => setOption('isArrows', val)} __nextHasNoMarginBottom />

		<ToggleControl label={__('Dots', 'b-blocks')} checked={carousel?.isDots ?? ('carousel' === layout)} onChange={val => setOption('isDots', val)} __nextHasNoMarginBottom />
	</PanelBody>;
};
export default Carousel;
