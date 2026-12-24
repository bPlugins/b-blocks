import { __ } from '@wordpress/i18n';

import {  Label, MediaArea, MultiSelectControl } from '../../../../../../../bpl-tools/Components';


const ImageSettings = ({ attributes, setAttributes, index, filterImages }) => {
	const { images = [], isFilter = false, galleryCategories = [] } = attributes;
	const categories = (isFilter && Array.isArray(galleryCategories)) ? galleryCategories : [];
	const image = images[index] || {};
	const { categories: imageCats = [] } = image;
	const setImage = val => setAttributes({ images: images.map((img, i) => (i === index ? { ...img, ...val } : img)) });

	return <>

		<MediaArea label={__('Choose image', 'b-blocks')} width='auto' height='100%' value={{ ...image, url: image?.sizes?.thumbnail?.url || image?.url }} onChange={val => {
			if (!val?.id) {
				setAttributes({ images: images.filter((_, i) => i !== index) });
				return;
			}
			const [picked] = filterImages([wp.media.attachment(val.id).toJSON()]);
			setAttributes({ images: images.map((img, i) => (i === index ? { ...picked, categories: img?.categories, customLink: img?.customLink, video: img?.video, tile: img?.tile } : img)) });
		}} />

		{0 < categories.length && <div className='bPlMB10'>
			<Label className='bPlMB5'>{__('Categories', 'b-blocks')}</Label>
			<MultiSelectControl value={imageCats} limit={Infinity} options={[
				...categories.map(({ slug, label }) => ({ label: label || slug, value: slug })),
				...imageCats.filter(slug => !categories.some(cat => cat.slug === slug)).map(slug => ({ label: slug, value: slug }))
			]} onChange={val => setImage({ categories: val })} />
		</div>}

	</>;
};
export default ImageSettings;