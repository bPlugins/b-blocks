import { sanitizeURL } from '../../../../../bpl-tools/utils/common';
import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import oldClass from '../../../utils/oldClass';

const PriceLists = ({ attributes, itemId }) => {
	const { products = [], columns, layout, isDesc, isSep } = attributes;

	return <div className={`${prefix} ${prefix}-${layout || 'vertical'}${oldClass(layout || 'vertical')} bBlocksColumns-${columns?.desktop} bBlocksColumnsTablet-${columns?.tablet} bBlocksColumnsMobile-${columns?.mobile}${oldClass(`columns-${columns?.desktop} columns-tablet-${columns?.tablet} columns-mobile-${columns?.mobile}`)}`}>
		{products.map((item, index) => {
			const { img, name, desc, price } = item;

			return <div key={index} className={`bBlocksPriceListsItem${oldClass('priceItem')}`} id={`${itemId}-${index}`}>
				{img?.url && <img className={`bBlocksPriceListsImage${oldClass('productImage')}`} src={sanitizeURL(img?.url)} alt={img?.alt} />}

				<div className={`bBlocksPriceListsDetails${oldClass('productDetails')}`}>
					<h4 className={`bBlocksPriceListsName${oldClass('productName')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(name) }} />

					{isDesc && <p className={`bBlocksPriceListsDescription${oldClass('productDescription')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(desc) }} />}

					<span className={`bBlocksPriceListsPrice${oldClass('productPrice')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(price) }} />
				</div>

				{isSep && <span className={`bBlocksPriceListsSeparator${oldClass('productSeparator')}`}></span>}
			</div>;
		})}
	</div>;
}
export default PriceLists;