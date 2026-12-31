import '../utils/i18nFallback';
import { createRoot } from 'react-dom/client';
import { __ } from '@wordpress/i18n';
import qrcode from 'qrcode-generator';

import './style.scss';
import Style from './Components/Common/Style';
import { prefix } from './utils/data';

document.addEventListener('DOMContentLoaded', () => {
	const socialShareEls = document.querySelectorAll('.wp-block-b-blocks-social-share[data-attributes]');
	socialShareEls.forEach(socialShareEl => {
		try {
			const attributes = JSON.parse(socialShareEl.dataset.attributes);

			// A page that a cache saved before 2.2.0 has only the old icon classes: the styles need these two.
			socialShareEl.querySelectorAll(`ul.${prefix} > li.icon`).forEach((el, index) => el.classList.add(`${prefix}Icon`, `${prefix}Icon-${index}`));

			const styleEl = socialShareEl.querySelector(`:scope > .${prefix}Style`);
			if (!styleEl) return;

			createRoot(styleEl).render(<Style attributes={attributes} id={socialShareEl.id} />);

			socialShareEl?.removeAttribute('data-attributes');

			// WeChat has no share link: the visitor scans a QR code of this page with the WeChat app. The code is drawn
			// here, in the browser (goodshare's WeChat button loads it from a Google Charts address that no longer works).
			socialShareEl.addEventListener('click', e => {
				const wechat = e.target.closest('[data-social="wechat"]');
				if (!wechat) return;
				e.preventDefault();
				e.stopPropagation();

				const qr = qrcode(0, 'M');
				qr.addData(wechat.dataset.url || window.location.href);
				qr.make();

				const dialog = document.createElement('dialog');
				dialog.className = `${prefix}WeChat`;

				const title = document.createElement('p');
				title.textContent = __('Scan with WeChat to share this page', 'b-blocks');

				const img = document.createElement('img');
				img.src = qr.createDataURL(5, 8);
				img.alt = __('QR code of this page', 'b-blocks');

				const close = document.createElement('button');
				close.type = 'button';
				close.textContent = __('Close', 'b-blocks');
				close.addEventListener('click', () => dialog.close());

				dialog.append(title, img, close);
				dialog.addEventListener('close', () => dialog.remove());
				dialog.addEventListener('click', ev => ev.target === dialog && dialog.close());
				document.body.appendChild(dialog);
				dialog.showModal();
			}, true);
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});