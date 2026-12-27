import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Shape from './Components/Common/Shape';

// The inner blocks stay in the page as PHP printed them (their own scripts need them there), so React renders only the style and the shape
document.addEventListener('DOMContentLoaded', () => {
	const shapeDividerEls = document.querySelectorAll('.wp-block-b-blocks-shape-divider');
	shapeDividerEls.forEach(shapeDividerEl => {
		const attributes = JSON.parse(shapeDividerEl.dataset.attributes);
		createRoot(shapeDividerEl.querySelector(':scope > .bBlocksShapeDividerSvg, :scope > .shapeSvg')).render(<>
			<Style attributes={attributes} id={shapeDividerEl.id} />
			<Shape attributes={attributes} />
		</>);
		shapeDividerEl?.removeAttribute('data-attributes');
	});
});
