import { createRoot } from 'react-dom/client';

import { ImageCompare } from './Components/Common/ImageCompare';
import Style from './Components/Common/Style';
import { sanitizeHtml } from '../utils/sanitizeHtml';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';
import oldClass from '../utils/oldClass';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const imageCompareEls = document.querySelectorAll('.wp-block-b-blocks-image-comparison[data-attributes]');
	imageCompareEls.forEach(imgCompareEl => {
		try {
			const attributes = JSON.parse(imgCompareEl.dataset.attributes);
			const { isLabel, beforeLabel, afterLabel, isCap, cap, orientation } = attributes;

			const beforeLabelEl = isLabel && beforeLabel && <div className={`b-blocks-label b-blocks-before-label b-blocks-${orientation} ${orientation === "horizontal" ? `b-blocks-label-bottom${oldClass('bottom')}` : `b-blocks-label-center${oldClass('center')}`}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml( beforeLabel ) }} />

			const afterLabelEl = isLabel && afterLabel && <div className={`b-blocks-label b-blocks-after-label b-blocks-${orientation} ${orientation === "horizontal" ? `b-blocks-label-bottom${oldClass('bottom')}` : `b-blocks-label-center${oldClass('center')}`}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml( afterLabel ) }} />

			const captionEl = isCap && cap && <div className='b-blocks-caption' dangerouslySetInnerHTML={{ __html: sanitizeHtml( cap ) }} />

			createRoot(imgCompareEl).render(<>
				<Style attributes={attributes} id={imgCompareEl.id} />

				<ImageCompare {...{ afterLabelEl, beforeLabelEl, captionEl }} attributes={attributes} />
			</>);

			imgCompareEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});