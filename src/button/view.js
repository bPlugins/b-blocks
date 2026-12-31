import { createRoot } from 'react-dom/client';

import { sanitizeHTML } from '../../../bpl-tools/utils/common';

import './style.scss';
import Button from './Components/Common/Button';
import Style from './Components/Common/Style';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';
import oldClass from '../utils/oldClass';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const buttonEls = document.querySelectorAll('.wp-block-b-blocks-button[data-attributes]');
	buttonEls.forEach(buttonEl => {
		try {
			const attributes = JSON.parse(buttonEl.dataset.attributes);

			createRoot(buttonEl).render(<>
				<Style attributes={attributes} id={buttonEl.id} />

				<RenderButton attributes={attributes} />
			</>);

			buttonEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});

const RenderButton = ({ attributes }) => {
	const { text } = attributes;

	return <Button attributes={attributes}>
		{text && <span className={`bBlocksBtnText${oldClass('btnText')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(text) }} />}
	</Button>
}
