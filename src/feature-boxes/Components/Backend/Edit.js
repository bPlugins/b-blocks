import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { useBlockProps, RichText } from '@wordpress/block-editor';
import { produce } from 'immer';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const Edit = ({ attributes, setAttributes, clientId }) => {
	const { features = [], columns, isIcon, isTitle, isSep, isDesc } = attributes;

	const [activeIndex, setActiveIndex] = useState(0);

	const updateFeature = (type, val) => {
		const newFeatures = produce(features, draft => {
			draft[activeIndex][type] = val;
		});
		setAttributes({ features: newFeatures });
	}

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} updateFeature={updateFeature} activeIndex={activeIndex} setActiveIndex={setActiveIndex} />

		<div {...useBlockProps()}>
			<div>
				<Style attributes={attributes} id={`block-${clientId}`} />

				<div className={`${prefix} bBlocksColumns-${columns.desktop} bBlocksColumnsTablet-${columns.tablet} bBlocksColumnsMobile-${columns.mobile}${oldClass(`columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}`)}`}>
					{features.map((item, index) => {
						const { isUpIcon, icon, upIcon, title, desc } = item;

						return <div key={index} onClick={() => setActiveIndex(index)} className={`bBlocksFeatureBoxesItem${oldClass('feature')} ${index === activeIndex ? 'bPlNowEditing' : ''}`} id={`feature-${index}`}>
							{isIcon && <div className={`bBlocksFeatureBoxesIcon${oldClass('featureIcon')}`}>
								{isUpIcon ? <img className={upIcon?.id ? `wp-image-${upIcon?.id}` : null} src={upIcon?.url} alt={upIcon?.alt} /> : icon?.class && <i className={icon?.class}></i>}
							</div>}

							<div className={`bBlocksFeatureBoxesDetails${oldClass('featureDetails')}`}>
								{isTitle && <RichText className={`bBlocksFeatureBoxesTitle${oldClass('featureTitle')}`} tagName='h4' value={title} onChange={val => updateFeature('title', val)} placeholder={__('Feature title', 'b-blocks')} inlineToolbar />}

								{isSep && <span className={`bBlocksFeatureBoxesSeparator${oldClass('featureSeparator')}`}></span>}

								{isDesc && <RichText className={`bBlocksFeatureBoxesDescription${oldClass('featureDescription')}`} tagName='p' value={desc} onChange={val => updateFeature('desc', val)} placeholder={__('Description of the feature', 'b-blocks')} inlineToolbar />}
							</div>
						</div>;
					})}
				</div>
			</div>
		</div>
	</>
};
export default Edit;