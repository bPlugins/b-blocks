import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import PriceLists from './Components/Frontend/PriceLists';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const priceListsEls = document.querySelectorAll('.wp-block-b-blocks-price-lists');
	priceListsEls.forEach(priceListsEl => {
		const attributes = JSON.parse(priceListsEl.dataset.attributes);
		createRoot(priceListsEl).render(<>
			<Style attributes={attributes} id={priceListsEl.id} />
			<PriceLists attributes={attributes} />
		</>);
		priceListsEl?.removeAttribute('data-attributes');
	});
});
