import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import oldClass from '../../../utils/oldClass';

const FeatureBoxes = ({ attributes, itemId }) => {
	const { features = [], columns, isIcon, isTitle, isSep, isDesc } = attributes;

	return <div className={`${prefix} bBlocksColumns-${columns?.desktop} bBlocksColumnsTablet-${columns?.tablet} bBlocksColumnsMobile-${columns?.mobile}${oldClass(`columns-${columns?.desktop} columns-tablet-${columns?.tablet} columns-mobile-${columns?.mobile}`)}`}>
		{features.map((item, index) => {
			const { isUpIcon, icon, upIcon, title, desc } = item;

			return <div key={index} className={`bBlocksFeatureBoxesItem${oldClass('feature')}`} id={`${itemId}-${index}`}>
				{isIcon && <div className={`bBlocksFeatureBoxesIcon${oldClass('featureIcon')}`}>
					{isUpIcon ? upIcon?.url && <img className={upIcon?.id ? `wp-image-${upIcon?.id}` : null} src={upIcon?.url} alt={upIcon?.alt} /> : icon?.class && <i className={icon?.class}></i>}
				</div>}

				<div className={`bBlocksFeatureBoxesDetails${oldClass('featureDetails')}`}>
					{isTitle && title && <h4 className={`bBlocksFeatureBoxesTitle${oldClass('featureTitle')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(title) }} />}

					{isSep && <span className={`bBlocksFeatureBoxesSeparator${oldClass('featureSeparator')}`}></span>}

					{isDesc && desc && <p className={`bBlocksFeatureBoxesDescription${oldClass('featureDescription')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(desc) }} />}
				</div>
			</div>;
		})}
	</div>;
}
export default FeatureBoxes;