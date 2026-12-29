import { Fragment } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { PanelBody, SelectControl, RangeControl, TextControl, ToggleControl } from '@wordpress/components';

import { Label, BtnGroup, InlineMediaUpload, SortableControl } from '../../../../../../bpl-tools/Components';

import { categoriesPosition, imageFittings } from '../../../utils/options';
import { Notice } from '@wordpress/components';

const Elements = ({ attributes, setAttributes, taxOfPostType, updateObj }) => {
	const { elementsSort, isFImg, fImgFitting, isFImgLink, isTitle, isTitleLink, isMeta, isMetaAuthor, isMetaDate, isMetaCategory, metaCategoryIn, metaTaxonomies = {}, isMetaReadTime, metaReadTimeIcon, isMetaReadTimeSec, metaReadTimeLabel, isMetaComment, isExcerpt, isExcerptFromContent, excerptLength, isReadMore, readMoreLabel, isLinkNewTab } = attributes;

	return <>
		{isTitle && isMeta && <PanelBody className='bPlPanelBody' title={__('Elements', 'b-blocks')}>
			<SortableControl label={__('Sort Element:', 'b-blocks')} value={elementsSort} onChange={val => setAttributes({ elementsSort: val })} />
		</PanelBody>}


		<PanelBody className='bPlPanelBody' title={__('Feature Image', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Show Feature Image', 'b-blocks')} checked={isFImg} onChange={val => setAttributes({ isFImg: val })} />

			{isFImg && <>
				<SelectControl className='bPlMT20' label={__('Fitting:', 'b-blocks')} labelPosition='left' value={fImgFitting} onChange={val => setAttributes({ fImgFitting: val })} options={imageFittings} />

				<ToggleControl className='bPlMT10' label={__('Enable Link', 'b-blocks')} checked={isFImgLink} onChange={val => setAttributes({ isFImgLink: val })} />
			</>}
			<Notice className='bPlMT20' status='info' isDismissible={false}>
				{__('Size is a Pro option.', 'b-blocks')}
			</Notice>
		</PanelBody>


		<PanelBody className='bPlPanelBody' title={__('Title', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Show Title', 'b-blocks')} checked={isTitle} onChange={val => setAttributes({ isTitle: val })} />

			{isTitle && <ToggleControl className='bPlMT10' label={__('Enable Title Link', 'b-blocks')} checked={isTitleLink} onChange={val => setAttributes({ isTitleLink: val })} />}
		</PanelBody>


		<PanelBody className='bPlPanelBody' title={__('Meta Data', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Show Meta Data', 'b-blocks')} checked={isMeta} onChange={val => setAttributes({ isMeta: val })} />

			{isMeta && <>
				<hr />

				<Label className='bPlMB10'><strong>{__('Author', 'b-blocks')}</strong></Label>

				<ToggleControl label={__('Show Author', 'b-blocks')} checked={isMetaAuthor} onChange={val => setAttributes({ isMetaAuthor: val })} />

				<hr />

				<Label className='bPlMB10'><strong>{__('Date', 'b-blocks')}</strong></Label>

				<ToggleControl label={__('Show Date', 'b-blocks')} checked={isMetaDate} onChange={val => setAttributes({ isMetaDate: val })} />

				<hr />


				<Label className='bPlMB10'><strong>{__('Category', 'b-blocks')}</strong></Label>

				<ToggleControl label={__('Show Category', 'b-blocks')} checked={isMetaCategory} onChange={val => setAttributes({ isMetaCategory: val })} />

				{isMetaCategory && <>
					<BtnGroup label={__('Category In:', 'b-blocks')} value={metaCategoryIn} onChange={val => setAttributes({ metaCategoryIn: val })} options={categoriesPosition} />
				</>}

				<hr />
				<hr />

				<Label className='bPlMB10'><strong>{__('Taxonomies', 'b-blocks')}</strong></Label>
				{taxOfPostType?.map((t, i) => {
					const { selected = [] } = metaTaxonomies;
					const { name, slug } = t;

					return <Fragment key={slug}>
						<ToggleControl className={i ? 'bPlMT20' : ''} label={/* translators: %s: taxonomy name */ sprintf(__('Show %s Taxonomy', 'b-blocks'), name)} checked={selected?.includes(slug)} onChange={val => {
							const newObj = { ...metaTaxonomies };
							if (val) {
								newObj[slug] = {};
							} else {
								delete newObj[slug];
							}
							newObj['selected'] = val ? [...selected, slug] : selected?.filter(s => s !== slug)

							setAttributes({ metaTaxonomies: newObj });
						}} />

						{selected?.includes(slug) && <InlineMediaUpload className='bPlMT10' label={/* translators: %s: taxonomy name */ sprintf(__('%s Icon:', 'b-blocks'), name)} value={metaTaxonomies?.[slug]?.icon} types={['image']} onChange={val => updateObj('metaTaxonomies', slug, val, 'icon')} placeholder={/* translators: %s: taxonomy name */ sprintf(__('Enter %s Icon URL', 'b-blocks'), name)} />}
					</Fragment>
				})}

				<hr />
				<hr />

				<Label className='bPlMB10'><strong>{__('Reading Time', 'b-blocks')}</strong></Label>

				<ToggleControl label={__('Show Reading Time', 'b-blocks')} checked={isMetaReadTime} onChange={val => setAttributes({ isMetaReadTime: val })} />

				{isMetaReadTime && <>
					<small>{__('Reading Time will be displayed if the post has content!', 'b-blocks')}</small>

					<ToggleControl className='bPlMT10' label={__('Show Reading Time Seconds', 'b-blocks')} checked={isMetaReadTimeSec} onChange={val => setAttributes({ isMetaReadTimeSec: val })} />

					<TextControl className='bPlMT10' label={__('Reading Time Label:', 'b-blocks')} value={metaReadTimeLabel} onChange={val => setAttributes({ metaReadTimeLabel: val })} placeholder={__('Reading Time Label', 'b-blocks')} />

					<InlineMediaUpload className='bPlMT10' label={__('Reading Time Icon:', 'b-blocks')} value={metaReadTimeIcon} types={['image']} onChange={val => setAttributes({ metaReadTimeIcon: val })} placeholder={__('Enter Reading Time Icon URL', 'b-blocks')} />
				</>}

				<hr />

				<Label className='bPlMB10'><strong>{__('Comment', 'b-blocks')}</strong></Label>

				<ToggleControl label={__('Show Comment', 'b-blocks')} checked={isMetaComment} onChange={val => setAttributes({ isMetaComment: val })} />

				{isMetaComment && <>
					<small>{__('Comment Count will be displayed if the comment status is open!', 'b-blocks')}</small>
				</>}
			</>}
			<Notice className='bPlMT20' status='info' isDismissible={false}>
				{__('Turning off the author link, custom author, date, category and comment icons, and the date format are Pro options.', 'b-blocks')}
			</Notice>
		</PanelBody>


		<PanelBody className='bPlPanelBody' title={__('Excerpt', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Show Excerpt', 'b-blocks')} checked={isExcerpt} onChange={val => setAttributes({ isExcerpt: val })} />

			{isExcerpt && <>
				<ToggleControl className='bPlMT15' label={__('Show Excerpt from Content', 'b-blocks')} checked={isExcerptFromContent} onChange={val => setAttributes({ isExcerptFromContent: val })} />

				<Label className='bPlMT15'>{__('Excerpt Length:', 'b-blocks')}</Label>
				<RangeControl value={excerptLength} onChange={val => setAttributes({ excerptLength: val })} min={-1} max={120} step={1} />
				<small>{(isExcerptFromContent ? __('Set -1 to show all the content', 'b-blocks') : __('Set -1 to show all the excerpt', 'b-blocks'))}</small>
			</>}
			<Notice className='bPlMT20' status='info' isDismissible={false}>
				{__('Show Ellipsis is a Pro option.', 'b-blocks')}
			</Notice>
		</PanelBody>


		<PanelBody className='bPlPanelBody' title={__('Read More', 'b-blocks')} initialOpen={false}>
			<ToggleControl label={__('Show Read More', 'b-blocks')} checked={isReadMore} onChange={val => setAttributes({ isReadMore: val })} />

			{isReadMore && <>
				<Label>{__('Read More Label:', 'b-blocks')}</Label>
				<TextControl value={readMoreLabel} onChange={val => setAttributes({ readMoreLabel: '' === val ? 'Read More' : val })} />

				<ToggleControl label={__('Open link in new tab', 'b-blocks')} checked={isLinkNewTab} onChange={val => setAttributes({ isLinkNewTab: val })} />
			</>}
			<Notice className='bPlMT20' status='info' isDismissible={false}>
				{__('Position is a Pro option.', 'b-blocks')}
			</Notice>
		</PanelBody>
	</>
}
export default withSelect((select) => {
	return {
		imageSizes: select('core/block-editor')?.getSettings()?.imageSizes?.map(s => ({ label: s.name, value: s.slug }))
	}
})(Elements);