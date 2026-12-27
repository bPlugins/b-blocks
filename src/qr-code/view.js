import './style.scss';
import { qrImage } from './utils/functions';

document.addEventListener('DOMContentLoaded', () => {
	document.querySelectorAll('.wp-block-b-blocks-qr-code img[data-url]').forEach(img => {
		img.src = qrImage(img.dataset.url, img.dataset.color, img.dataset.bgColor);
	});
});
