import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

import 'animate.css/animate.compat.css'; // Only this block gets it: scopeLibraryCSS in webpack.config.js
import './style.scss';
import Style from './Components/Common/Style';
import { animateText } from './utils/animateText';
import { prefix } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';
import oldClass from '../utils/oldClass';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const allAnimatedText = document.querySelectorAll('.wp-block-b-blocks-animated-text[data-attributes]');
	allAnimatedText.forEach(animatedText => {
		try {
			const attributes = JSON.parse(animatedText.dataset.attributes);

			createRoot(animatedText).render(<>
				<Style attributes={attributes} id={animatedText.id} />

				<AnimatedText attributes={attributes} id={animatedText.id} />
			</>);

			animatedText?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});

const AnimatedText = ({ attributes }) => {
	const { loop, animateIn, inEffect, inSequence, outEffect, outSequence, content } = attributes;

	const contentRef = useRef(null);

	useEffect(() => {
		const el = contentRef.current;
		let stop = () => {};

		const intersectionObserver = new IntersectionObserver((entries) => {
			if (entries[0].intersectionRatio <= 0) return;

			stop = animateText(el, content, attributes);

			intersectionObserver.unobserve(el);
		});
		intersectionObserver.observe(el);

		return () => { intersectionObserver.disconnect(); stop(); };
	}, [loop, animateIn, inEffect, inSequence, outEffect, outSequence, content]);

	return <div className={prefix}>
		<p className={`bBlocksAnimatedTextContent${oldClass('content')}`} dir='auto' ref={contentRef}>{content}</p>
	</div>
}