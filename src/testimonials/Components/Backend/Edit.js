
import { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import { RichText, MediaUpload, MediaUploadCheck, useBlockProps } from '@wordpress/block-editor';
import { ToolbarButton } from '@wordpress/components';
import { produce } from 'immer';

// Settings Components
import { tabController } from '../../../../../bpl-tools/utils/functions';
import ExpandButton from '../Common/ExpandButton';

import '../../editor.scss';
import Settings from './Settings/Settings';
import Style from '../Common/Style';
import Layout from '../Common/Layout/Layout';
import { upload } from '../../utils/icons';
import { htmlTagsStrip } from '../../utils/functions';
import { withDispatch } from '@wordpress/data';
import oldClass from '../../../utils/oldClass';

// What screen readers say about the slider: the same texts render.php prints for visitors.
const a11y = {
	prevSlideMessage: __('Previous slide', 'b-blocks'),
	nextSlideMessage: __('Next slide', 'b-blocks'),
	firstSlideMessage: __('This is the first slide', 'b-blocks'),
	lastSlideMessage: __('This is the last slide', 'b-blocks'),
	/* translators: {{index}} is replaced by the number of the slide: keep it as it is */
	paginationBulletMessage: __('Go to slide {{index}}', 'b-blocks')
};

const Edit = props => {
	const { attributes, setAttributes, clientId, isSelected, selectBlock } = props;
	const { items, elements, textLength } = attributes;

	useEffect(() => { clientId && !props.attributes.cId && setAttributes({ cId: clientId.substring(0, 10) }); }, [clientId]); // Set cId once: writing it on every load marked the post as changed

	useEffect(() => tabController(), [isSelected]);
	const [activeIndex, setActiveIndex] = useState(0);

	const updateItem = (type, val, childType = false) => {
		const newItems = produce(items, draft => {
			if (childType) {
				draft[activeIndex][type][childType] = val;
			} else {
				draft[activeIndex][type] = val;
			}
		});
		setAttributes({ items: newItems });
	}

	const itemsEls = items.map((item) => {
		const { name, deg, img, reviewText } = item;
		const contentLength = htmlTagsStrip(reviewText).length;

		return {
			img: <div className="upload">
				<MediaUploadCheck >
					<MediaUpload allowedTypes={['image']} value={img} onSelect={({ id, url, alt, title }) => updateItem('img', { id, url, alt, title })} render={({ open }) => <ToolbarButton label={__('upload', 'b-blocks')} icon={upload} onClick={open} />} />
				</MediaUploadCheck>
			</div>,

			name: elements?.name && <RichText tagName="h3" className={`bBlocksTestimonialsName${oldClass('name')}`} value={name} onChange={(val) => updateItem("name", val)} placeholder={__('Enter your name', 'b-blocks')} inlineToolbar />,

			deg: elements?.deg && <RichText tagName="h5" className={`bBlocksTestimonialsDeg${oldClass('deg')}`} value={deg} onChange={(val) => updateItem("deg", val)} placeholder={__('Enter your designation', 'b-blocks')} inlineToolbar />,

			reviewText: <ReviewText attributes={attributes} elements={elements} contentLength={contentLength} textLength={textLength} reviewText={reviewText} updateItem={updateItem} />
		}
	});

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} updateItem={updateItem} activeIndex={activeIndex} setActiveIndex={setActiveIndex} />

		<div {...useBlockProps()} onClick={() => selectBlock(clientId)}>
			<Style attributes={attributes} id={`block-${clientId}`} />

			<div className={`bBlocksTestimonialsDir${oldClass('btbTestimonialsDir')}`}>
				<Layout itemsEls={itemsEls} ToolbarButton={ToolbarButton} MediaUpload={MediaUpload} MediaUploadCheck={MediaUploadCheck} isBackend={true} attributes={{ ...attributes, a11y }} activeIndex={activeIndex} setActiveIndex={setActiveIndex} updateItem={updateItem} __={__} RichText={RichText} />
			</div>
		</div>
	</>;
};
export default withDispatch((dispatch, ownProps) => {
	return {
		selectBlock: () => {
			dispatch('core/block-editor').selectBlock(ownProps.clientId);
		}
	};
})(Edit);




const ReviewText = ({ attributes, elements, contentLength, textLength, reviewText, updateItem }) => {
	const [expanded, setExpanded] = useState(false);

	return <>
		{elements?.reviewText && <RichText tagName="p" className={`bBlocksTestimonialsReviewText${oldClass('reviewText')}`} value={reviewText} onChange={(val) => updateItem("reviewText", val)} placeholder={__('Enter your review', 'b-blocks')} inlineToolbar />}

		{contentLength > textLength && <ExpandButton attributes={attributes} reviewText={reviewText} expanded={expanded} onChange={() => setExpanded(!expanded)} />}
	</>
}