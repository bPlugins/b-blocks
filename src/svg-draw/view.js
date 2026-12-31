import { createRoot } from 'react-dom/client';

import Style from './Components/Common/Style';
import SVGDraw from './Components/Frontend/SVGDraw';
import './style.scss';

document.addEventListener('DOMContentLoaded', () => {
	const svgDrawEls = document.querySelectorAll('.wp-block-b-blocks-svg-draw[data-attributes]');
	svgDrawEls.forEach(svgDrawEl => {
		try {
			const attributes = JSON.parse(svgDrawEl.dataset.attributes);

			createRoot(svgDrawEl).render(
				<>
					<Style attributes={attributes} id={svgDrawEl.id} />
					<SVGDraw attributes={attributes} />
				</>
			);

			svgDrawEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});