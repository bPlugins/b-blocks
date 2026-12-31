import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import TextPath from './Components/Common/TextPath';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const textPathEls = document.querySelectorAll('.wp-block-b-blocks-text-path[data-attributes]');
	textPathEls.forEach(textPathEl => {
		try {
			const attributes = JSON.parse(textPathEl.dataset.attributes);

			createRoot(textPathEl).render(<>
				<Style attributes={attributes} id={textPathEl.id} />

				<TextPath attributes={attributes} />
			</>);

			textPathEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});