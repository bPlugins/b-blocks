import '../utils/i18nFallback';
import { createRoot } from 'react-dom/client';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import 'swiper/css/effect-creative';

import './style.scss';
import Posts from './Components/Frontend/Posts';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const postsEls = document.querySelectorAll('.wp-block-b-blocks-posts[data-attributes]');
	postsEls.forEach(postsEl => {
		try {
			const attributes = JSON.parse(postsEl.dataset.attributes);

			// #firstPosts: pages cached before 2.2.0.
			const firstPostsText = postsEl.querySelector('pre.bBlocksPostsFirst, pre#firstPosts')?.innerText;
			const firstPosts = firstPostsText ? JSON.parse(firstPostsText?.replace(/\n/g, ' ')?.replace(/\s+/g, ' ')?.trim()) : [];

			createRoot(postsEl).render(<Posts firstPosts={firstPosts} attributes={attributes} id={postsEl.id} />);

			postsEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});