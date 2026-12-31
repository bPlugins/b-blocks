import { MediaUpload, useBlockProps } from '@wordpress/block-editor';
import { Button, Dashicon, Placeholder, withNotices } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import Style from '../Common/Style';
import ImageGalleryFrontend from '../Frontend/ImageGalleryFrontend';
import Settings from './Settings/Settings';

const Edit = props => {
	const { attributes, setAttributes, clientId, isSelected, noticeUI } = props;
	const { images } = attributes;

	// The Pro fallbacks (without Pro the preview shows what the page shows) are in ImageGalleryFrontend and Style, as on
	// the page. The page gets the same texts from render.php.
	const viewAttributes = {
		...attributes,
		bBlocksTexts: {
			all: __('All', 'b-blocks'),
			filter: __('Filter images', 'b-blocks'),
			// translators: 1: number of images shown, 2: number of images in the chosen category
			shown: __('Images shown: %1$d of %2$d', 'b-blocks'),
			loadMore: __('Load more', 'b-blocks'),
			preview: __('Preview', 'b-blocks'),
			prev: __('Previous image', 'b-blocks'),
			next: __('Next image', 'b-blocks'),
			// translators: %d: number of the image (or of the carousel position)
			goTo: __('Go to image %d', 'b-blocks'),
			play: __('Play autoplay', 'b-blocks'),
			pause: __('Pause autoplay', 'b-blocks'),
			gallery: __('Image gallery', 'b-blocks'),
			// translators: what screen readers call the carousel region (as in "Image gallery, carousel")
			carousel: __('carousel', 'b-blocks')
		}
	};

	// Filter Image properties. The upgrade's own keys (categories, customLink, video, tile) are kept, and when images come back
	// from the Media Library they are copied over from the image with the same id. Only images from the Media Library go
	// through here: a duplicated image shares its id with the original, so a gallery image passed through again would get
	// back a setting just cleared on it from its twin.
	const filterImages = value => {
		if (value?.length) {
			const newValue = value.map(val => {
				const { categories, customLink, video, tile } = images.find(img => img?.id === val?.id) || {};
				return { id: val?.id, url: val?.url, alt: val?.alt, name: val?.name, title: val?.title, sizes: val?.sizes, caption: val?.caption, description: val?.description, link: val?.link, categories: val?.categories || categories, customLink: val?.customLink || customLink, video: val?.video || video, tile: val?.tile || tile }
			});
			return newValue;
		}

		return []
	}

	const id = `block-${clientId}`;

	// Per-image replace (+) and delete (trash) buttons, drawn by ImageGalleryFrontend in each image.
	const imageControls = (img, index) => <>
		<MediaUpload
			allowedTypes={['image']}
			accept='image/*'
			value={img.id}
			onSelect={newImg => {
				const copyImages = structuredClone(images);
				copyImages[index] = filterImages([newImg])[0];
				setAttributes({ images: copyImages });
			}}
			render={({ open }) => <Dashicon className='bBlockImageGalleryEditButton' icon='plus-alt' onClick={open} />}
		/>

		<Dashicon className='bBlockImageGalleryImgDeleteButton' onClick={() => setAttributes({ images: images.filter((_, i) => index !== i) })} icon='trash' />
	</>;

	const placeholder = <Placeholder
		className='bBlockImageGalleryUpload'
		label={__(' Gallery Images', 'b-blocks')}
		instructions={__('Select image files from your library.', 'b-blocks')}
		icon='format-gallery'
		notices={noticeUI}>
		<MediaUpload
			allowedTypes={['image']}
			accept='image/*'
			multiple={true}
			value={Array.isArray(images) ? images.map(({ id }) => id) : images.id}
			onSelect={val => setAttributes({ images: filterImages(val) })}
			render={({ open }) => <Button className='components-button is-primary' label={__('Media Library', 'b-blocks')} onClick={open}>{__('Media Library', 'b-blocks')}</Button>}
		/>
	</Placeholder>;

	return <>
		<Settings settings={props} filterImages={filterImages} />

		<div {...useBlockProps()}>
			<div>
				<Style attributes={viewAttributes} id={id} isBackend={true} />

				{0 === images.length ? placeholder : <ImageGalleryFrontend attributes={viewAttributes} id={id} isBackend={true} renderControls={imageControls} />}
			</div>

			{isSelected && 0 < images.length && <MediaUpload allowedTypes={['image']} accept='image/*' multiple value={images[images.length - 1].id} onSelect={newImgs => setAttributes({ images: [...images, ...filterImages(newImgs)] })} render={({ open }) => <Button className='bBlockImageGalleryUploadButton' label={__('Add Images', 'b-blocks')} icon='plus-alt' onClick={open}> {__('Add Images', 'b-blocks')}</Button>}
			/>}
		</div>
	</>;
};
export default withNotices(Edit);