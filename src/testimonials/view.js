
import { useState } from 'react';
import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import Layout from './Components/Common/Layout/Layout';
import ExpandButton from './Components/Common/ExpandButton';
import { sanitizeHtml } from '../utils/sanitizeHtml';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';
import oldClass from '../utils/oldClass';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

//b testimonials Directory
document.addEventListener('DOMContentLoaded', () => {

	const btestimonialsEls = document.querySelectorAll('.wp-block-b-blocks-testimonials[data-attributes]');
	btestimonialsEls.forEach(testimonialsEl => {
		try {
			const attributes = JSON.parse(testimonialsEl.dataset.attributes);

			createRoot(testimonialsEl).render(<>
				<Style attributes={attributes} id={testimonialsEl.id} />

				<TestimonialsDir attributes={attributes} />
			</>);

			testimonialsEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});

const TestimonialsDir = ({ attributes }) => {
	const { items = [], elements = {}, textLength } = attributes;
	const { expandBtn } = elements;

	const itemsEls = items.map((item) => {
		const { name, deg, reviewText = '' } = item;

		const ReviewText = () => {
			const [expanded, setExpanded] = useState(false);

			const contentLength = reviewText.length;
			const showText = expanded ? reviewText : reviewText.slice(0, textLength);
			const text = expandBtn ? showText : reviewText;

			return (elements?.reviewText && reviewText) && <>
				<p className={`bBlocksTestimonialsReviewText${oldClass('reviewText')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml( text ) }} />

				{contentLength > textLength && <ExpandButton attributes={attributes} reviewText={reviewText} expanded={expanded} onChange={() => setExpanded(!expanded)} />}
			</>
		}

		return {
			img: <></>,
			name: (elements?.name && name) && <h3 className={`bBlocksTestimonialsName${oldClass('name')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml( name ) }} />,
			deg: (elements?.deg && deg) && <h5 className={`bBlocksTestimonialsDeg${oldClass('deg')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml( deg ) }} />,
			reviewText: <ReviewText />
		}
	})

	return <div className={`bBlocksTestimonialsDir${oldClass('btbTestimonialsDir')}`}>
		<Layout attributes={attributes} itemsEls={itemsEls} />
	</div>
}