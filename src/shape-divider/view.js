import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Shape from './Components/Common/Shape';

// The inner blocks stay in the page as PHP printed them (their own scripts need them there), so React renders only the style and the shape
document.addEventListener('DOMContentLoaded', () => {
	const shapeDividerEls = document.querySelectorAll('.wp-block-b-blocks-shape-divider');
	shapeDividerEls.forEach(shapeDividerEl => {
		try {
			// A page cached before 2.2.0 has the whole block in its HTML and no settings here: it stays as it is.
			if (!shapeDividerEl.dataset.attributes) return;

			const shapeEl = shapeDividerEl.querySelector(':scope > .bBlocksShapeDividerSvg, :scope > .shapeSvg');
			if (!shapeEl) return;

			const attributes = JSON.parse(shapeDividerEl.dataset.attributes);
			createRoot(shapeEl).render(<>
				<Style attributes={attributes} id={shapeDividerEl.id} />
				<Shape attributes={attributes} />
			</>);
			shapeDividerEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});
