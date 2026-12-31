import '../utils/i18nFallback';
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Checklist from './Components/Frontend/Checklist';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener( 'DOMContentLoaded', () => {
	const els = document.querySelectorAll( '.wp-block-b-blocks-interactive-checklist[data-attributes]' );

	els.forEach( ( el ) => {
		try {
			const attributes = JSON.parse( el.dataset.attributes );

			createRoot( el ).render( <>
				<Style attributes={ attributes } id={ el.id } />

				<Checklist attributes={ attributes } id={ el.id } />
			</> );

			el?.removeAttribute( 'data-attributes' );
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	} );
} );
