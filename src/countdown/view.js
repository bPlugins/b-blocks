import { createRoot } from 'react-dom/client';

import { sanitizeHTML } from '../../../bpl-tools/utils/common';

import './style.scss';
import Style from './Components/Common/Style';
import Countdown from './Components/Common/Countdown';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';
import oldClass from '../utils/oldClass';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const countdownEls = document.querySelectorAll('.wp-block-b-blocks-countdown[data-attributes]');
	countdownEls.forEach(countdownEl => {
		try {
			const attributes = JSON.parse(countdownEl.dataset.attributes);

			createRoot(countdownEl).render(<>
				<Style attributes={attributes} id={countdownEl.id} />

				<Countdown attributes={attributes} Box={Box} />
			</>);

			countdownEl?.removeAttribute('data-attributes');
			countdownEl?.removeAttribute('data-nonce');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});

const Box = (props) => {
	const { is, boxClass, digit, isLabels, label } = props;

	return is && <div className={`bBlocksCountdownItem${oldClass('countdownItem')} ${boxClass}`}>
		<span className={`bBlocksCountdownDigit${oldClass('digit')}`}>{digit}</span>
		{(isLabels && label) && <label className={`bBlocksCountdownLabel${oldClass('label')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(label) }} />}
	</div>;
};