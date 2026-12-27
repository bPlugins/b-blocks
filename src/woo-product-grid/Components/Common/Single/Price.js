import { sanitizeHtml } from '../../../../utils/sanitizeHtml';

const Price = ( { product } ) => product.priceHtml
	? <div className='b-blocks-woo-product-grid-price' dangerouslySetInnerHTML={ { __html: sanitizeHtml( product.priceHtml ) } } />
	: null;

export default Price;
