import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Details from './Components/Frontend/Details';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

const init = () => {
	const detailsEls = document.querySelectorAll( '.wp-block-b-blocks-woo-product-details[data-attributes]' );

	detailsEls.forEach( ( detailsEl ) => {

		let attributes;
		try {
			attributes = JSON.parse( detailsEl.dataset.attributes );
		} catch {
			return;
		}

		createRoot( detailsEl ).render( <>
			<Style attributes={ attributes } id={ detailsEl.id } />

			<Details attributes={ attributes } />
		</> );

		detailsEl?.removeAttribute( 'data-attributes' );
	} );
};

'loading' === document.readyState ? document.addEventListener( 'DOMContentLoaded', init ) : init();