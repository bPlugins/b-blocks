import { sanitizeHTML } from '../../../../../bpl-tools/utils/common';

import { enabledIcon, disabledIcon } from '../../utils/icons';
import oldClass from '../../../utils/oldClass';

const PriceFeatures = ({ features }) => {
	return <div className={`bBlocksPricingTableFeatures${oldClass('priceFeatures')}`}>
		{features?.map((feature, index) => {
			const { isEnable, label } = feature;

			return <div key={index} className={`bBlocksPricingTableFeature${oldClass('priceFeature')}`}>
				{isEnable ? enabledIcon : disabledIcon}

				<span className={`bBlocksPricingTableFeatureLabel${oldClass('priceFeatureLabel')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(label) }} />
			</div>;
		})}
	</div>
}
export default PriceFeatures;