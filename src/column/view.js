
import { style } from './Components/Common/Style';
import './style.scss';

document.addEventListener('DOMContentLoaded', () => {
	const columnEls = document.querySelectorAll('.wp-block-b-blocks-column[data-attributes]');
	columnEls.forEach(columnEl => {
		try {
			const attributes = JSON.parse(columnEl.dataset.attributes);
			const columns = columnEl.dataset.columns;
			const columnGap = columnEl.dataset.columnGap;
			const styleEl = document.createElement('style');
			styleEl.innerHTML = style(attributes, columnEl.id, columns, columnGap);
			columnEl.prepend(styleEl);
		
			columnEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});