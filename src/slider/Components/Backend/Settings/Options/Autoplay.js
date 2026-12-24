import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';

const Autoplay = ({ attributes, setAttributes }) => {
	const { isAutoplay, autoplayOptions = {} } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Autoplay', 'b-blocks')} initialOpen={false}>
		<ToggleControl label={__('Enable Autoplay', 'b-blocks')} checked={isAutoplay} onChange={val => setAttributes({ isAutoplay: val })} />
		<small>{__('Autoplay will not work in backend', 'b-blocks')}</small>

		{isAutoplay && <>
			<RangeControl className='bPlMT20' label={__('Delay (s):', 'b-blocks')} value={autoplayOptions.delay} onChange={val => setAttributes({ autoplayOptions: { ...autoplayOptions, delay: val } })} min={0} max={10} step={.05} beforeIcon='visibility' />
			<small>{__('Smaller delay value will be autoplay faster', 'b-blocks')}</small>

			<ToggleControl className='bPlMT20' label={__('Disable on Interaction', 'b-blocks')} checked={autoplayOptions.disableOnInteraction} onChange={val => setAttributes({ autoplayOptions: { ...autoplayOptions, disableOnInteraction: val } })} />

			<ToggleControl className='bPlMT10' label={__('Pause on Mouse Enter', 'b-blocks')} checked={autoplayOptions.pauseOnMouseEnter} onChange={val => setAttributes({ autoplayOptions: { ...autoplayOptions, pauseOnMouseEnter: val } })} />
			<small>{__("If 'Disable on Interaction' is also enabled, it will stop autoplay instead of pause", 'b-blocks')}</small>

			<ToggleControl className='bPlMT10' label={__('Reverse Direction', 'b-blocks')} checked={autoplayOptions.reverseDirection} onChange={val => setAttributes({ autoplayOptions: { ...autoplayOptions, reverseDirection: val } })} />

			<ToggleControl className='bPlMT10' label={__('Stop on Last Slide', 'b-blocks')} checked={autoplayOptions.stopOnLastSlide} onChange={val => setAttributes({ autoplayOptions: { ...autoplayOptions, stopOnLastSlide: val } })} />
		</>}
	</PanelBody>;
};
export default Autoplay;
