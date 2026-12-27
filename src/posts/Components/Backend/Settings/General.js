import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { decodeEntities } from '@wordpress/html-entities';
import { PanelBody, SelectControl, RangeControl, ToggleControl, PanelRow, FormTokenField, __experimentalNumberControl as NumberControl, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { Label, Device, BtnGroup, HelpPanel } from '../../../../../../bpl-tools/Components';
import { pxUnit, emUnit, vhUnit } from '../../../../../../bpl-tools/utils/options';
import { primaryColor, secondaryColor } from '../../../../../../bpl-tools/utils/data';

import { pluginSlug } from '../../../../utils/data';
import { layouts, effects, postsOrdersBy, postsOrders, subLayouts, contentHeights } from '../../../utils/options';
import { Notice } from '@wordpress/components';

const SliderOptions = ({ attributes, setAttributes }) => {
	const { sliderIsLoop, sliderIsTouchMove, sliderIsAutoplay, sliderAutoplayOptions, sliderSpeed, sliderEffect, sliderIsPage, sliderIsPageClickable, sliderIsPageDynamic, sliderIsPrevNext } = attributes;

	return <PanelBody className='bPlPanelBody' title={__('Slider Options', 'b-blocks')} initialOpen={false}>
		<ToggleControl label={__('Enable Loop', 'b-blocks')} checked={sliderIsLoop} onChange={val => setAttributes({ sliderIsLoop: val })} />

		<ToggleControl className='bPlMT10' label={__('Enable Touch Move', 'b-blocks')} checked={sliderIsTouchMove} onChange={val => setAttributes({ sliderIsTouchMove: val })} />

		<ToggleControl className='bPlMT10' label={__('Enable Autoplay', 'b-blocks')} checked={sliderIsAutoplay} onChange={val => setAttributes({ sliderIsAutoplay: val })} />

		{sliderIsAutoplay && <>
			<Label className='bPlMT10'>{__('Autoplay Delay (s):', 'b-blocks')}</Label>
			<RangeControl value={sliderAutoplayOptions.delay} onChange={val => setAttributes({ sliderAutoplayOptions: { ...sliderAutoplayOptions, delay: val } })} min={0} max={10} step={.05} />
			<small>{__('Smaller delay value will be autoplay faster', 'b-blocks')}</small>
		</>}

		<Label>{__('Speed (s):', 'b-blocks')}</Label>
		<RangeControl value={sliderSpeed} onChange={val => setAttributes({ sliderSpeed: val })} min={0} max={10} step={.05} />
		<small>{__('Smaller speed & delay value will be slide faster', 'b-blocks')}</small>

		<PanelRow className='bPlMT20'>
			<Label className=''>{__('Effect:', 'b-blocks')}</Label>
			<SelectControl value={sliderEffect} onChange={cng => setAttributes({ sliderEffect: cng })} options={effects} />
		</PanelRow>
		<small>{__('To work fade & creative effects properly, set single column per view', 'b-blocks')}</small>

		<Label><strong>{__('Pagination:', 'b-blocks')}</strong></Label>
		<ToggleControl label={__('Show Pagination', 'b-blocks')} checked={sliderIsPage} onChange={val => setAttributes({ sliderIsPage: val })} />

		{sliderIsPage && <>
			<ToggleControl className='bPlMT10' label={__('Enable Pagination Clickable', 'b-blocks')} checked={sliderIsPageClickable} onChange={val => setAttributes({ sliderIsPageClickable: val })} />

			<ToggleControl className='bPlMT10' label={__('Enable Pagination Dynamic Bullets', 'b-blocks')} checked={sliderIsPageDynamic} onChange={val => setAttributes({ sliderIsPageDynamic: val })} />
		</>}

		<Label><strong>{__('Preview Next Button:', 'b-blocks')}</strong></Label>
		<ToggleControl label={__('Show Preview Next Button', 'b-blocks')} checked={sliderIsPrevNext} onChange={val => setAttributes({ sliderIsPrevNext: val })} />
	</PanelBody>
}

const General = ({ attributes, setAttributes, postTypes, getTaxonomy, device }) => {
	const { layout, subLayout, columns, columnGap, rowGap, isContentEqualHight, sliderHeight, content, postType, selectedCategories, isPostsPerPageAll, postsPerPage, postsOrderBy, postsOrder, postsOffset } = attributes;

	const isGrid = 'grid' === layout;
	const isGrid1 = 'grid1' === layout;
	const isSlider = 'slider' === layout;
	const isTicker = 'ticker' === layout;

	// The category field works with names: two categories with one name get their ID added.
	const categories = (getTaxonomy('category') || []).map((cat, i, all) => ({
		id: cat.id,
		label: decodeEntities(cat.name) + (all.some(other => other.id !== cat.id && other.name === cat.name) ? ` (#${cat.id})` : '')
	}));

	const props = { attributes, setAttributes }

	return <>

		<HelpPanel slug={pluginSlug} docsLink='https://bplugins.com/docs/advanced-post-block' />

		<PanelBody className='bPlPanelBody' title={__('Layout', 'b-blocks')} initialOpen={true}>
			<Label className='bPlMB5'>{__('Layout:', 'b-blocks')}</Label>
			<BtnGroup value={layout} onChange={val => {
				setAttributes({
					layout: val,
					subLayout: (['slider', 'ticker'].includes(val) && ['default', 'title-meta'].includes(subLayout)) || ('ticker' === val && 'overlay-half-content' === subLayout) ? 'left-image' : subLayout,
					columns: ['slider', 'ticker'].includes(val) ? { ...columns, desktop: 2 } : columns
				});
			}} options={layouts} isTextIcon={true} />

			<PanelRow className='bPlMT20'>
				<Label className=''>{__('Sub Layout:', 'b-blocks')}</Label>
				<SelectControl value={subLayout} onChange={val => {
					setAttributes({ subLayout: val });
					'default' === val || 'title-meta' === val || 'left-image' === val || 'right-image' === val ? setAttributes({
						contentBG: { color: '' },
						titleColor: primaryColor,
						metaCategoryIn: 'image',
						metaTextColor: '',
						metaLinkColor: secondaryColor,
						metaIconColor: primaryColor,
						excerptColor: ''
					}) : 'overlay-content' === val || 'overlay-content-hover' === val || 'overlay-box' === val || 'overlay-content-box' === val ? setAttributes({
						contentBG: { color: '#000000b3' },
						titleColor: '#e7f0fe',
						metaCategoryIn: 'content',
						metaTextColor: '#fff',
						metaLinkColor: '#b6d2fc',
						metaIconColor: '#e7f0fe',
						excerptColor: '#fff'
					}) : 'overlay-half-content' === val ? setAttributes({
						contentBG: { type: 'gradient', gradient: 'linear-gradient(0deg, #000000bf 0%, #0000 100%)' },
						titleColor: '#fff',
						metaCategoryIn: 'content',
						metaTextColor: '#fff',
						metaLinkColor: '#b6d2fc',
						metaIconColor: '#e7f0fe',
						excerptColor: '#fff'
					}) : '';

					'left-image' === val || 'right-image' === val ? setAttributes({
						columns: { ...columns, desktop: 2 }
					}) : setAttributes({
						columns: { ...columns, desktop: 3 }
					});

					'overlay-box' === val || 'overlay-content-box' === val ? setAttributes({
						contentAlign: 'center'
					}) : setAttributes({
						contentAlign: 'left'
					});
				}}
					options={
						isGrid1 ? subLayouts.filter(l => !['left-image', 'right-image'].includes(l.value)) :
							isSlider ? subLayouts.filter(l => !['default', 'title-meta'].includes(l.value)) :
								isTicker ? subLayouts.filter(l => !['overlay-half-content'].includes(l.value)) :
									subLayouts
					}
				/>
			</PanelRow>
			<small>{__('Some settings may change when sub layout will be changed.', 'b-blocks')}</small>

			{!isGrid1 && !isTicker && <>
				<PanelRow className='bPlMT20'>
					<Label className='bPlMB5'>{__('Columns:', 'b-blocks')}</Label>
					<Device />
				</PanelRow>
				<RangeControl value={columns[device]} onChange={val => { setAttributes({ columns: { ...columns, [device]: val } }) }} min={1} max={6} step={1} beforeIcon='grid-view' />
			</>}

			{!isTicker && <>
				<Label>{__('Column Gap:', 'b-blocks')}</Label>
				<RangeControl value={columnGap} onChange={val => setAttributes({ columnGap: val })} min={0} max={100} step={1} beforeIcon='arrow-right-alt' />
			</>}

			{!isSlider && <>
				<Label>{__('Row Gap:', 'b-blocks')}</Label>
				<RangeControl value={rowGap} onChange={val => setAttributes({ rowGap: val })} min={0} max={150} step={1} beforeIcon='arrow-down-alt' />
			</>}

			{(isGrid || isGrid1) && <ToggleControl className='bPlMT20' label={__('Post Equal Height', 'b-blocks')} checked={isContentEqualHight} onChange={val => setAttributes({ isContentEqualHight: val })} />}

			{isSlider && <UnitControl className='bPlMT20' label={__('Slider Min Height:', 'b-blocks')} labelPosition='left' value={sliderHeight} onChange={val => setAttributes({ sliderHeight: val })} units={[pxUnit(), emUnit(), vhUnit()]} />}

			<SelectControl className='bPlMT20' label={__('Content/Texts Height:', 'b-blocks')} labelPosition='left' value={content?.height} onChange={val => setAttributes({ content: { ...content, height: val } })} options={contentHeights} />
		</PanelBody>

		<PanelBody className='bPlPanelBody' title={__('Posts Query', 'b-blocks')} initialOpen={false}>
			<PanelRow>
				<Label className=''>{__('Post Type:', 'b-blocks')}</Label>
				<SelectControl value={postType} onChange={val => setAttributes({ postType: val, selectedTaxonomies: [] })} options={postTypes} />
			</PanelRow>

			{'post' === postType && categories.length ? <>
				<FormTokenField
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					__experimentalExpandOnFocus
					__experimentalShowHowTo={false}
					label={__('Select Categories:', 'b-blocks')}
					value={categories.filter(cat => selectedCategories.includes(cat.id)).map(cat => cat.label)}
					suggestions={categories.map(cat => cat.label)}
					maxSuggestions={100}
					onChange={val => setAttributes({ selectedCategories: categories.filter(cat => val.includes(cat.label)).map(cat => cat.id) })}
				/>
			</> : null}

			<Label>{__('Post Per Page:', 'b-blocks')}</Label>
			<RangeControl value={postsPerPage} onChange={val => setAttributes({ postsPerPage: val, isPostsPerPageAll: -1 === val })} min={-1} max={36} step={1} />
			<small>{__('To show all posts set -1', 'b-blocks')}</small>

			<PanelRow className='bPlMT20'>
				<Label className=''>{__('Post Order By:', 'b-blocks')}</Label>
				<SelectControl value={postsOrderBy} onChange={val => setAttributes({ postsOrderBy: val })} options={postsOrdersBy} />
			</PanelRow>

			<PanelRow className='bPlMT20'>
				<Label className=''>{__('Post Order:', 'b-blocks')}</Label>
				<SelectControl value={postsOrder} onChange={val => setAttributes({ postsOrder: val })} options={postsOrders} />
			</PanelRow>

			{!isPostsPerPageAll && <>
				<NumberControl className='bPlMT20' label={__('Post Offset:', 'b-blocks')} labelPosition='left' value={postsOffset} onChange={val => setAttributes({ postsOffset: parseInt(val) })} min={0} />
				<small>{__('`Post Offset` will not work if `Post Per Page` is -1', 'b-blocks')}</small>
			</>}

			<Notice className='bPlMT20' status='info' isDismissible={false}>
				{__('Select Tags, Select Taxonomies for filter, Include Posts, Exclude Posts and Exclude Current Post are Pro options.', 'b-blocks')}
			</Notice>
		</PanelBody>

		{isSlider && <SliderOptions {...props} />}

	</>
}

export default withSelect((select, { attributes }) => {
	const { getPostTypes, getEntityRecords } = select('core');
	const { getDeviceType, getCurrentPostType, getCurrentPostId } = select('core/editor');

	const { postType } = attributes;
	const taxonomies = getEntityRecords('root', 'taxonomy', { per_page: -1 });

	return {
		device: getDeviceType()?.toLowerCase(),

		postTypes: getPostTypes({ per_page: -1 })?.filter(p => p.viewable && !['apb', 'attachment', 'nav_menu_item'].includes(p.slug) && !p.slug.startsWith('wp_'))?.map(({ name, slug }) => ({ label: name, value: slug })),

		currentPostType: getCurrentPostType(),

		currentPostId: getCurrentPostId(),

		allTaxonomies: 'post' === postType ? taxonomies?.filter(tax => tax.types.includes('post')).filter(tax => tax.slug !== 'category' && tax.slug !== 'post_tag') : taxonomies?.filter(tax => tax.types.includes(postType)),

		getTaxonomy: slug => getEntityRecords('taxonomy', slug, { per_page: -1, context: 'view' })
	}
})(General);