import '../utils/i18nFallback';
import { createRoot } from 'react-dom/client';
import Facebook from "./Components/Common/Facebook";
import Style from './Components/Common/Style';
import './style.scss';

document.addEventListener('DOMContentLoaded', () => {
	const facebookPages = document.querySelectorAll('.wp-block-b-blocks-facebook-page[data-attributes]');
	facebookPages.forEach(facebookPage => {
		try {
			const attributes = JSON.parse(facebookPage.dataset.attributes);
			const facebookKey = facebookPage.dataset.facebookkey;
			if (!facebookKey || !attributes?.facebook?.link) return;
			createRoot(facebookPage).render(<>
				<Style attributes={attributes} id={facebookPage.id} />
				<Facebook attributes={attributes} facebookKey={facebookKey} />
			</>);

			facebookPage?.removeAttribute('data-attributes');
			facebookPage?.removeAttribute('data-facebookkey');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});