import { sanitizeURL } from '../../../../../bpl-tools/utils/common';
import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';

const PriceLists = ({ attributes }) => {
	const { products = [], columns, layout, isDesc, isSep } = attributes;

	return <div className={`${prefix} ${layout || 'vertical'} columns-${columns?.desktop} columns-tablet-${columns?.tablet} columns-mobile-${columns?.mobile}`}>
		{products.map((item, index) => {
			const { img, name, desc, price } = item;

			return <div key={index} className='bBlocksPriceListsItem priceItem' id={`priceItem-${index}`}>
				{img?.url && <img className='productImage' src={sanitizeURL(img?.url)} alt={img?.alt} />}

				<div className='productDetails'>
					<h4 className='productName' dangerouslySetInnerHTML={{ __html: sanitizeHtml(name) }} />

					{isDesc && <p className='productDescription' dangerouslySetInnerHTML={{ __html: sanitizeHtml(desc) }} />}

					<span className='productPrice' dangerouslySetInnerHTML={{ __html: sanitizeHtml(price) }} />
				</div>

				{isSep && <span className='productSeparator'></span>}
			</div>;
		})}
	</div>;
}
export default PriceLists;