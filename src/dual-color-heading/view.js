import { createRoot } from 'react-dom/client';
import DualColorHeading from './Components/Common/DualColorHeading/DualColorHeading';
import Style from './Components/Common/Style';
import './style.scss';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const dualColorHeadingEls = document.querySelectorAll('.wp-block-b-blocks-dual-color-heading[data-attributes]');
	dualColorHeadingEls.forEach(dualColorHeadingEl => {
		try {
			const attributes = JSON.parse(dualColorHeadingEl.dataset.attributes);

			createRoot(dualColorHeadingEl).render(<>
				<Style attributes={attributes} id={dualColorHeadingEl.id} />

				<DualColorHeading attributes={attributes} />
			</>);

			dualColorHeadingEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});