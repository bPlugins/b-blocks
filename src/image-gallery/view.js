import { createRoot } from 'react-dom/client';

import './style.scss';
import './gallery.scss';
import Style from './Components/Common/Style';
import ImageGalleryFrontend from './Components/Frontend/ImageGalleryFrontend';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {

	window.Peekbox?.bind('[data-peekbox="bBlockImageGalleryPreviewBtn"]', { sanitize: true, toolbar: { start: ['counter'], center: [], end: ['zoom', 'slideshow', 'fullscreen', 'thumbnails', 'close'] } });

	const galleryEls = document.querySelectorAll('.wp-block-b-blocks-image-gallery[data-attributes]');

	galleryEls.forEach(galleryEl => {
		const attributes = JSON.parse(galleryEl?.dataset?.attributes);

		createRoot(galleryEl).render(<>
			<Style attributes={attributes} id={galleryEl?.id} />

			<ImageGalleryFrontend attributes={attributes} id={galleryEl?.id} />
		</>);

		galleryEl?.removeAttribute('data-attributes');
	});
});
