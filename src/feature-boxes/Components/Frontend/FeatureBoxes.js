import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';

const FeatureBoxes = ({ attributes }) => {
	const { features = [], columns, isIcon, isTitle, isSep, isDesc } = attributes;

	return <div className={`${prefix} columns-${columns?.desktop} columns-tablet-${columns?.tablet} columns-mobile-${columns?.mobile}`}>
		{features.map((item, index) => {
			const { isUpIcon, icon, upIcon, title, desc } = item;

			return <div key={index} className='feature' id={`feature-${index}`}>
				{isIcon && <div className='featureIcon'>
					{isUpIcon ? upIcon?.url && <img className={upIcon?.id ? `wp-image-${upIcon?.id}` : null} src={upIcon?.url} alt={upIcon?.alt} /> : icon?.class && <i className={icon?.class}></i>}
				</div>}

				<div className='featureDetails'>
					{isTitle && title && <h4 className='featureTitle' dangerouslySetInnerHTML={{ __html: sanitizeHtml(title) }} />}

					{isSep && <span className='featureSeparator'></span>}

					{isDesc && desc && <p className='featureDescription' dangerouslySetInnerHTML={{ __html: sanitizeHtml(desc) }} />}
				</div>
			</div>;
		})}
	</div>;
}
export default FeatureBoxes;