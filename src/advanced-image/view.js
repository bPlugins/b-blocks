import { createRoot } from 'react-dom/client';
import './style.scss';
import Style from './Components/Common/Style';
import AdvancedImage from './Components/Frontend/AdvancedImage';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const advancedImageEls = document.querySelectorAll('.wp-block-b-blocks-advanced-image[data-attributes]');
	advancedImageEls.forEach(advancedImageEl => {
		try {
			const attributes = JSON.parse(advancedImageEl.dataset.attributes);
			const featuredImageURL = advancedImageEl.dataset.featured_image_url;

			createRoot(advancedImageEl).render(<>
				<Style attributes={attributes} id={advancedImageEl.id} />

				<AdvancedImage attributes={attributes} featuredImageURL={featuredImageURL} />
			</>);

			advancedImageEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});