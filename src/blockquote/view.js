import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Blockquote from './Components/Frontend/Blockquote';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener( 'DOMContentLoaded', () => {
	const blockquoteEls = document.querySelectorAll( '.wp-block-b-blocks-blockquote[data-attributes]' );

	blockquoteEls.forEach( ( blockquoteEl ) => {
		try {
			const attributes = JSON.parse( blockquoteEl.dataset.attributes );

			createRoot( blockquoteEl ).render( <>
				<Style attributes={ attributes } id={ blockquoteEl.id } />

				<Blockquote attributes={ attributes } />
			</> );

			blockquoteEl?.removeAttribute( 'data-attributes' );
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	} );
} );
