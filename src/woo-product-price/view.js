import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Price from './Components/Frontend/Price';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener( 'DOMContentLoaded', () => {
	const priceEls = document.querySelectorAll( '.wp-block-b-blocks-woo-product-price[data-attributes]' );

	priceEls.forEach( ( priceEl ) => {
		try {
			const attributes = JSON.parse( priceEl.dataset.attributes );

			createRoot( priceEl ).render( <>
				<Style attributes={ attributes } id={ priceEl.id } />

				<Price attributes={ attributes } />
			</> );

			priceEl?.removeAttribute( 'data-attributes' );
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	} );
} );