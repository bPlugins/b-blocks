import { createRoot } from 'react-dom/client';

import './style.scss';
import ProductGrid from './Components/Frontend/ProductGrid';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

const parse = (value, fallback) => {
	try {
		return JSON.parse(value);
	} catch (error) {
		return fallback;
	}
};

const mount = () => {
	document.querySelectorAll('.wp-block-b-blocks-woo-product-grid').forEach((el) => {
		const attributes = parse(el.dataset.attributes, null);
		if (!attributes) return;

		const nonce = parse(el?.dataset?.nonce, '');

		// Printed by WooProductGrid::scriptData(), never read from the element.
		const ajaxUrl = window.bBlocksWooGrid?.ajaxUrl || '';

		const firstData = parse(el.dataset.firstProducts, {});

		createRoot(el).render(
			<ProductGrid firstData={firstData} ajaxUrl={ajaxUrl} nonce={nonce} soldKey={el.dataset.soldKey} attributes={attributes} id={el.id} />
		);

		el.removeAttribute('data-attributes');
		el.removeAttribute('data-nonce');
		el.removeAttribute('data-sold-key');
		el.removeAttribute('data-first-products');
	});
};

if ('loading' === document.readyState) {
	document.addEventListener('DOMContentLoaded', mount);
} else {
	mount();
}