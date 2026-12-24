import { __ } from '@wordpress/i18n';
import { PanelBody, SelectControl, ToggleControl } from '@wordpress/components';

// Link to and the lightbox. With Link to empty ("as before") Show Caption and Preview Image decide, as always. The lightbox
// switches are saved in `lightbox`; a gallery gets its own lightbox once one differs from its default (ImageGalleryFrontend).
// A saved Custom URL (from Pro) opens the lightbox, as on the page.
const LinkLightbox = ({ attributes, setAttributes }) => {
	const { isCap = true, isPreview = true, linkTo = '', lightbox = {} } = attributes;
	// "As before" opens it from the image (Show Caption off) or the Preview button.
	const hasLightbox = ['lightbox', 'custom'].includes(linkTo) || ('' === linkTo && (!isCap || isPreview));

	return <PanelBody className='bPlPanelBody' title={__('Link & Lightbox', 'b-blocks')} initialOpen={false}>
		<SelectControl label={__('Link to', 'b-blocks')} value={linkTo} onChange={val => setAttributes({ linkTo: val })} options={[
			{ label: __('As before (Preview button or image)', 'b-blocks'), value: '' },
			{ label: __('Lightbox (whole image)', 'b-blocks'), value: 'lightbox' },
			{ label: __('Media file', 'b-blocks'), value: 'media' },
			{ label: __('None', 'b-blocks'), value: 'none' }
		]} __next40pxDefaultSize __nextHasNoMarginBottom />

		{'' === linkTo && isCap && <>
			<ToggleControl className='bPlMT20' label={__('Preview Image?', 'b-blocks')} checked={isPreview} onChange={val => setAttributes({ isPreview: val })} />
			<small>{__('Preview will only for frontend!', 'b-blocks')}</small>
		</>}

		{hasLightbox && <>
			<p className='bPlMT20 bPlMB5'><strong>{__('Lightbox', 'b-blocks')}</strong></p>
			{[
				['isCaption', __('Caption', 'b-blocks'), true],
				['isDownload', __('Download button', 'b-blocks'), false],
				['isZoom', __('Zoom', 'b-blocks'), true],
				['isSlideshow', __('Slideshow', 'b-blocks'), true],
				['isFullscreen', __('Full screen', 'b-blocks'), true],
				['isThumbs', __('Thumbnails', 'b-blocks'), true]
			].map(([key, label, byDefault]) => <ToggleControl key={key} className='bPlMT10' label={label} checked={lightbox?.[key] ?? byDefault} onChange={val => setAttributes({ lightbox: { ...lightbox, [key]: val } })} __nextHasNoMarginBottom />)}
		</>}
	</PanelBody>;
};
export default LinkLightbox;
