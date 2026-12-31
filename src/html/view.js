import { createRoot } from 'react-dom/client';

import Style from './Components/Common/Style';
import HTMLBlock from './Components/Frontend/HTMLBlock';
import './style.scss';

document.addEventListener('DOMContentLoaded', () => {
	const htmlblockEls = document.querySelectorAll('.wp-block-b-blocks-html[data-attributes]');
	htmlblockEls.forEach(htmlblockEl => {
		try {
			const attributes = JSON.parse(htmlblockEl.dataset.attributes);

			createRoot(htmlblockEl).render(
				<>
					<Style attributes={attributes} id={htmlblockEl.id} />
					<HTMLBlock attributes={attributes} />
				</>
			);

			htmlblockEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});