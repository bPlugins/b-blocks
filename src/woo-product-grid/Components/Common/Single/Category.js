import { sanitizeHtml } from '../../../../utils/sanitizeHtml';

const Category = ( { product } ) => product.categoriesHtml
	? <div className='b-blocks-woo-product-grid-category' dangerouslySetInnerHTML={ { __html: sanitizeHtml( product.categoriesHtml ) } } />
	: null;

export default Category;
