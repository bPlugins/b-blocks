import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Divider from './Components/Frontend/Divider';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener( 'DOMContentLoaded', () => {
	const dividerEls = document.querySelectorAll( '.wp-block-b-blocks-divider[data-attributes]' );

	dividerEls.forEach( ( dividerEl ) => {
		try {
			const attributes = JSON.parse( dividerEl.dataset.attributes );

			createRoot( dividerEl ).render( <>
				<Style attributes={ attributes } id={ CSS.escape( dividerEl.id ) } />

				<Divider attributes={ attributes } />
			</> );

			dividerEl?.removeAttribute( 'data-attributes' );
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	} );
} );
