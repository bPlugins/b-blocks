import { sanitizeURL } from '../../../../../bpl-tools/utils/common';
import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';

const PriceLists = ({ attributes, itemId }) => {
	const { products = [], columns, layout, isDesc, isSep } = attributes;

	return <div className={`${prefix} ${prefix}-${layout || 'vertical'} ${layout || 'vertical'} columns-${columns?.desktop} columns-tablet-${columns?.tablet} columns-mobile-${columns?.mobile}`}>
		{products.map((item, index) => {
			const { img, name, desc, price } = item;

			return <div key={index} className='bBlocksPriceListsItem priceItem' id={`${itemId}-${index}`}>
				{img?.url && <img className='bBlocksPriceListsImage productImage' src={sanitizeURL(img?.url)} alt={img?.alt} />}

				<div className='bBlocksPriceListsDetails productDetails'>
					<h4 className='bBlocksPriceListsName productName' dangerouslySetInnerHTML={{ __html: sanitizeHtml(name) }} />

					{isDesc && <p className='bBlocksPriceListsDescription productDescription' dangerouslySetInnerHTML={{ __html: sanitizeHtml(desc) }} />}

					<span className='bBlocksPriceListsPrice productPrice' dangerouslySetInnerHTML={{ __html: sanitizeHtml(price) }} />
				</div>

				{isSep && <span className='bBlocksPriceListsSeparator productSeparator'></span>}
			</div>;
		})}
	</div>;
}
export default PriceLists;