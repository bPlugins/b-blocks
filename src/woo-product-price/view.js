import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Price from './Components/Frontend/Price';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener( 'DOMContentLoaded', () => {
	const priceEls = document.querySelectorAll( '.wp-block-b-blocks-woo-product-price[data-attributes]' );

	priceEls.forEach( ( priceEl ) => {
		const attributes = JSON.parse( priceEl.dataset.attributes );

		createRoot( priceEl ).render( <>
			<Style attributes={ attributes } id={ priceEl.id } />

			<Price attributes={ attributes } />
		</> );

		priceEl?.removeAttribute( 'data-attributes' );
	} );
} );