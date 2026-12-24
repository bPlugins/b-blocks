import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { Button, Flex, FlexBlock, PanelBody, SelectControl, TextControl, ToggleControl } from '@wordpress/components';

// Filter bar and its categories. A category is { slug, label }: the slug is made from the name when it is added and
// never changes, so renaming a category keeps its images (images store the slugs in their own `categories` key).
const Filter = ({ attributes, setAttributes }) => {
	const { images = [], isFilter = false, galleryCategories = [], filterOptions = {} } = attributes;
	const categories = Array.isArray(galleryCategories) ? galleryCategories : [];
	const { allLabel = '', isAll = true, defaultCat = '' } = filterOptions || {};
	const [newLabel, setNewLabel] = useState('');

	return <PanelBody className='bPlPanelBody' title={__('Filter', 'b-blocks')} initialOpen={false}>
		<ToggleControl label={__('Show filter bar', 'b-blocks')} help={__('Give images categories (Images panel); visitors filter them with buttons above the gallery.', 'b-blocks')} checked={isFilter} onChange={val => setAttributes({ isFilter: val })} __nextHasNoMarginBottom />

		{isFilter && <>
			<p className='bPlMT20 bPlMB5'><strong>{__('Categories', 'b-blocks')}</strong></p>
			{!categories.length && <p>{__('No categories yet. Add the first one below.', 'b-blocks')}</p>}

			{categories.map(({ slug, label }, index) => <Flex key={slug} className='bPlMB5' gap={1}>
				<FlexBlock>
					<TextControl aria-label={__('Category name', 'b-blocks')} value={label} onChange={val => setAttributes({ galleryCategories: categories.map((cat, i) => (i === index ? { ...cat, label: val } : cat)) })} __next40pxDefaultSize __nextHasNoMarginBottom />
				</FlexBlock>
				<Button size='small' icon='arrow-up-alt2' label={__('Move up', 'b-blocks')} disabled={0 === index} onClick={() => setAttributes({ galleryCategories: categories.map((cat, i) => (i === index - 1 ? categories[index] : (i === index ? categories[index - 1] : cat))) })} />
				<Button size='small' icon='arrow-down-alt2' label={__('Move down', 'b-blocks')} disabled={categories.length - 1 === index} onClick={() => setAttributes({ galleryCategories: categories.map((cat, i) => (i === index + 1 ? categories[index] : (i === index ? categories[index + 1] : cat))) })} />
				{/* Deleting a category also takes it off every image, and off "Show first". */}
				<Button size='small' icon='trash' isDestructive label={__('Delete category', 'b-blocks')} onClick={() => setAttributes({
					galleryCategories: categories.filter((_, i) => i !== index),
					images: images.map(image => (image?.categories?.includes(slug) ? { ...image, categories: image.categories.filter(s => s !== slug) } : image)),
					...(slug === defaultCat ? { filterOptions: { ...filterOptions, defaultCat: '' } } : {})
				})} />
			</Flex>)}

			<Flex className='bPlMT10' gap={1} align='flex-start'>
				<FlexBlock>
					<TextControl aria-label={__('New category name', 'b-blocks')} placeholder={__('New category name', 'b-blocks')} value={newLabel} onChange={setNewLabel} __next40pxDefaultSize __nextHasNoMarginBottom />
				</FlexBlock>
				<Button variant='secondary' __next40pxDefaultSize disabled={!newLabel.trim()} onClick={() => {
					// Slug from the name (accents dropped; "category" for names without Latin letters or digits), unique in this gallery.
					const base = newLabel.trim().normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'category';
					const taken = categories.map(cat => cat.slug);
					let slug = base;
					for (let n = 2; taken.includes(slug); n++) {
						slug = `${base}-${n}`;
					}
					setAttributes({ galleryCategories: [...categories, { slug, label: newLabel.trim() }] });
					setNewLabel('');
				}}>{__('Add', 'b-blocks')}</Button>
			</Flex>

			<ToggleControl className='bPlMT20' label={__('Show "All" button', 'b-blocks')} checked={false !== isAll} onChange={val => setAttributes({ filterOptions: { ...filterOptions, isAll: val } })} __nextHasNoMarginBottom />

			{false !== isAll && <TextControl className='bPlMT10' label={__('"All" button text', 'b-blocks')} placeholder={__('All', 'b-blocks')} value={allLabel} onChange={val => setAttributes({ filterOptions: { ...filterOptions, allLabel: val } })} __next40pxDefaultSize __nextHasNoMarginBottom />}

			<SelectControl className='bPlMT10' label={__('Show first', 'b-blocks')} help={__('The category selected when the page opens.', 'b-blocks')} value={defaultCat} onChange={val => setAttributes({ filterOptions: { ...filterOptions, defaultCat: val } })} options={[
				{ label: false !== isAll ? (allLabel || __('All', 'b-blocks')) : __('First category', 'b-blocks'), value: '' },
				...categories.map(({ slug, label }) => ({ label: label || slug, value: slug }))
			]} __next40pxDefaultSize __nextHasNoMarginBottom />
		</>}
	</PanelBody>;
};
export default Filter;
