import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';

import { sanitizeHTML } from '../../../bpl-tools/utils/common';

import './style.scss';
import Button from './Components/Common/Button';
import Style from './Components/Common/Style';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const buttonEls = document.querySelectorAll('.wp-block-b-blocks-button');
	buttonEls.forEach(buttonEl => {
		const attributes = JSON.parse(buttonEl.dataset.attributes);

		createRoot(buttonEl).render(<>
			<Style attributes={attributes} id={buttonEl.id} />

			<RenderButton attributes={attributes} />
		</>);

		buttonEl?.removeAttribute('data-attributes');
	});
});

const RenderButton = ({ attributes }) => {
	const { text } = attributes;

	useEffect(() => {
		window['AOS']?.init();
	}, []);

	return <Button attributes={attributes}>
		{text && <span className='btnText' dangerouslySetInnerHTML={{ __html: sanitizeHTML(text) }} />}
	</Button>
}
