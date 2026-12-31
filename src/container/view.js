import { createRoot } from 'react-dom/client';

import './style.scss';
import SVGShape from './Components/Common/SVGShape';
import { shapeCSS } from './utils/functions';
import generateCSS from '../../../bpl-tools/Advanced/generateCSS';

const containerEls = document.querySelectorAll('.wp-block-b-blocks-container[data-attributes]');
containerEls?.forEach(containerEl => {
	try {
		const attributes = JSON.parse(containerEl.dataset.attributes);
		const { shape, advanced } = attributes;
		const { top, bottom } = shape;

		const styleEl = document.createElement('style');

		styleEl.innerHTML = shapeCSS(shape, containerEl.id) + ` ` + generateCSS(containerEl.id, advanced, false, false);
		containerEl.prepend(styleEl);

		// Only this container's own shapes, not those of a container inside it. A page that a cache saved before 2.2.0 has
		// only the topShaped and bottomShaped classes: the CSS needs the other two.
		const topShapedEl = containerEl.querySelector(':scope > div > .bBlocksContainerShapeTop, :scope > div > .topShaped');
		const bottomShapedEl = containerEl.querySelector(':scope > div > .bBlocksContainerShapeBottom, :scope > div > .bottomShaped');

		if (topShapedEl) {
			topShapedEl.classList.add('bBlocksContainerShape', 'bBlocksContainerShapeTop');
			createRoot(topShapedEl).render(<SVGShape data={top} />);
		}

		if (bottomShapedEl) {
			bottomShapedEl.classList.add('bBlocksContainerShape', 'bBlocksContainerShapeBottom');
			createRoot(bottomShapedEl).render(<SVGShape data={bottom} />);
		}

		containerEl?.removeAttribute('data-attributes');
		containerEl?.removeAttribute('data-bblocks-advanced');
	} catch (error) {
		// Settings that can't be read stop only this block, not the ones after it.
		// eslint-disable-next-line no-console
		console.error(error);
	}
})