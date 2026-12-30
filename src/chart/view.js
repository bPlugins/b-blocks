import '../utils/i18nFallback';
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import RenderChart from './Components/Common/RenderChart';

document.addEventListener('DOMContentLoaded', () => {
	const chartEls = document.querySelectorAll('.wp-block-b-blocks-chart[data-attributes]');
	chartEls.forEach(chartEl => {
		try {
			const attributes = JSON.parse(chartEl.dataset.attributes);

			createRoot(chartEl).render(<>
				<Style attributes={attributes} id={chartEl.id} />

				<RenderChart attributes={attributes} id={chartEl.id} />
			</>);

			chartEl?.removeAttribute('data-attributes');
		} catch (e) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(e);
		}
	});
});