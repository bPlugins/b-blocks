import '../utils/i18nFallback';
import { useRef } from 'react';
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import TDViewer from './Components/Common/TDViewer';

document.addEventListener('DOMContentLoaded', () => {
	const tdViewerEls = document.querySelectorAll('.wp-block-b-blocks-td-viewer[data-attributes]');
	tdViewerEls.forEach(tDViewerEl => {
		try {
			const attributes = JSON.parse(tDViewerEl.dataset.attributes);

			createRoot(tDViewerEl).render(<>
				<Style attributes={attributes} id={tDViewerEl.id} />

				<RenderTDViewer attributes={attributes} />
			</>);

			tDViewerEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});

const RenderTDViewer = ({ attributes }) => {
	const tdViewerRef = useRef(null);

	return <TDViewer attributes={attributes} ref={tdViewerRef} />
}