import { createRoot } from 'react-dom/client';
import Facebook from "./Components/Common/Facebook";
import Style from './Components/Common/Style';
import './style.scss';

document.addEventListener('DOMContentLoaded', () => {
	// Facebook's SDK only when a block on the page has a Facebook page to show.
	const hasPage = [...document.querySelectorAll('.wp-block-b-blocks-facebook-page')].some(el => JSON.parse(el.dataset.attributes || '{}')?.facebook?.link && el.dataset.facebookkey);
	if (hasPage && !document.getElementById('facebook-jssdk')) {
		const js = document.createElement('script');
		js.id = 'facebook-jssdk';
		js.src = "https://connect.facebook.net/en_US/sdk.js";
		document.body.appendChild(js);
	}

	const facebookPages = document.querySelectorAll('.wp-block-b-blocks-facebook-page');
	facebookPages.forEach(facebookPage => {
		const attributes = JSON.parse(facebookPage.dataset.attributes);
		const facebookKey = facebookPage.dataset.facebookkey;
		if (!facebookKey || !attributes?.facebook?.link) return;
		createRoot(facebookPage).render(<>
			<Style attributes={attributes} id={facebookPage.id} />
			<Facebook attributes={attributes} facebookKey={facebookKey} />
		</>);

		facebookPage?.removeAttribute('data-attributes');
		facebookPage?.removeAttribute('data-facebookkey');
	});
});