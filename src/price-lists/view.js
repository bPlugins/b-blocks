import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import PriceLists from './Components/Frontend/PriceLists';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const priceListsEls = document.querySelectorAll('.wp-block-b-blocks-price-lists');
	priceListsEls.forEach(priceListsEl => {
		try {
			// A page cached before 2.2.0 has the whole block in its HTML and no settings here: it stays as it is.
			if (!priceListsEl.dataset.attributes) return;

			const attributes = JSON.parse(priceListsEl.dataset.attributes);
			// The items' ids (#priceItem-0…): a page can hold several of these blocks, so the short ids are only for the first one, on a site that had them before 2.2.1.
			const itemId = true === window.bBlocksOldClassNames && priceListsEl === document.querySelector('.wp-block-b-blocks-price-lists, .wp-block-b-blocks-pricing-table') ? 'priceItem' : `${priceListsEl.id}-priceItem`;

			createRoot(priceListsEl).render(<>
				<Style attributes={attributes} id={priceListsEl.id} itemId={itemId} />
				<PriceLists attributes={attributes} itemId={itemId} />
			</>);
			priceListsEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});
