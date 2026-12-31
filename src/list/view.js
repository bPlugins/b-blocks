import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Frontend from './Components/Frontend/Frontend';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const listsEls = document.querySelectorAll('.wp-block-b-blocks-list[data-attributes]');
	listsEls.forEach(listEl => {
		try {
			const attributes = JSON.parse(listEl.dataset.attributes);

			createRoot(listEl).render(<>
				<Style attributes={attributes} id={listEl.id} />

				<Frontend attributes={attributes} />
			</>);

			listEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});