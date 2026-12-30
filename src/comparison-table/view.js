import '../utils/i18nFallback';
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import ComparisonTable from './Components/Frontend/ComparisonTable';
import { wrapperClasses } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const tables = document.querySelectorAll('.wp-block-b-blocks-comparison-table[data-attributes]');

	tables.forEach((el) => {
		let attributes = {};
		try {
			const raw = el.dataset.attributes;
			if (raw && raw !== 'undefined' && raw !== '') {
				attributes = JSON.parse(raw);
			}
		} catch (e) {
			attributes = {};
		}

		el.className = `${el.className} ${wrapperClasses(attributes)}`.trim();

		createRoot(el).render(<>
			<Style attributes={attributes} id={CSS.escape(el.id)} />

			<ComparisonTable attributes={attributes} />
		</>);

		el.removeAttribute('data-attributes');
	});
});
