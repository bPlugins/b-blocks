import { createRoot } from 'react-dom/client';

import { sanitizeHTML } from '../../../bpl-tools/utils/common';

import './style.scss';
import Style from './Components/Common/Style';
import Countdown from './Components/Common/Countdown';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const countdownEls = document.querySelectorAll('.wp-block-b-blocks-countdown[data-attributes]');
	countdownEls.forEach(countdownEl => {
		const attributes = JSON.parse(countdownEl.dataset.attributes);

		createRoot(countdownEl).render(<>
			<Style attributes={attributes} id={countdownEl.id} />

			<Countdown attributes={attributes} Box={Box} />
		</>);

		countdownEl?.removeAttribute('data-attributes');
		countdownEl?.removeAttribute('data-nonce');
	});
});

const Box = (props) => {
	const { is, boxClass, digit, isLabels, label } = props;

	return is && <div className={`bBlocksCountdownItem countdownItem ${boxClass}`}>
		<span className='bBlocksCountdownDigit digit'>{digit}</span>
		{(isLabels && label) && <label className='bBlocksCountdownLabel label' dangerouslySetInnerHTML={{ __html: sanitizeHTML(label) }} />}
	</div>;
};