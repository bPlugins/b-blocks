
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import PricingTable from './Components/Frontend/PricingTable';

document.addEventListener('DOMContentLoaded', () => {
	const pricingTableEls = document.querySelectorAll('.wp-block-b-blocks-pricing-table[data-attributes]');
	pricingTableEls.forEach(tableEl => {
		try {
			const attributes = JSON.parse(tableEl.dataset.attributes);

			const isBasic = tableEl.className.includes('basic');
			const isStandard = tableEl.className.includes('standard');
			const isUltimate = tableEl.className.includes('ultimate');

			// The items' ids (#priceItem-0…): a page can hold several of these blocks, so the short ids are only for the first one, on a site that had them before 2.2.1.
			const itemId = true === window.bBlocksOldClassNames && tableEl === document.querySelector('.wp-block-b-blocks-price-lists, .wp-block-b-blocks-pricing-table') ? 'priceItem' : `${tableEl.id}-priceItem`;

			createRoot(tableEl).render(<>
				<Style attributes={attributes} id={tableEl.id} itemId={itemId} isStandard={isStandard} />

				<PricingTable attributes={attributes} id={tableEl.id} itemId={itemId} isBasic={isBasic} isStandard={isStandard} isUltimate={isUltimate} />
			</>);

			tableEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});