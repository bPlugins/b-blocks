import { createRoot } from 'react-dom/client';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import './style.scss';
import Slider from './Components/Common/Slider';
import Style from './Components/Common/Style';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const sliderEls = document.querySelectorAll('.wp-block-b-blocks-slider[data-attributes]');
	sliderEls.forEach(sliderEl => {
		const attributes = JSON.parse(sliderEl.dataset.attributes);

		createRoot(sliderEl).render(<>
			<Style attributes={attributes} id={sliderEl.id} />
			<Slider attributes={attributes} />
		</>);

		sliderEl?.removeAttribute('data-attributes');
	});
});