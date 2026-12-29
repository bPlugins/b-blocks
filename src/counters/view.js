import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';

import { sanitizeHTML } from '../../../bpl-tools/utils/common';

import './style.scss';
import Style from './Components/Common/Style';
import Counter from './Components/Common/Counter';
import { performCounter } from './utils/functions';
import { prefix } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const countersEls = document.querySelectorAll('.wp-block-b-blocks-counters[data-attributes]');
	countersEls.forEach(countersEl => {
		const attributes = JSON.parse(countersEl.dataset.attributes);

		// The items' ids (#counter-0…): a page can hold several of these blocks, so only the first one keeps the short ids.
		const itemId = countersEl === countersEls[0] ? 'counter' : `${countersEl.id}-counter`;

		createRoot(countersEl).render(<Counters attributes={attributes} countersEl={countersEl} itemId={itemId} />);

		countersEl?.removeAttribute('data-attributes');
	});
});

const Counters = ({ attributes, countersEl, itemId }) => {
	const { counters = [], columns, duration, separator = {}, isLabel } = attributes;

	useEffect(() => {
		const counterEl = document.querySelectorAll(`#${countersEl.id} .${prefix} .counterNumber .number`);
		if (!counterEl.length) return;

		const intersectionObserver = new IntersectionObserver((entries) => {
			if (entries[0].intersectionRatio <= 0) return;

			performCounter(counterEl, duration, separator);
			intersectionObserver.unobserve(entries[0].target); // Remove if use multiple
		});
		intersectionObserver.observe(counterEl[0]);
	}, []);

	return <>
		<Style attributes={attributes} id={countersEl.id} itemId={itemId} />

		<div className={`${prefix} columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}`}>
			{counters?.map((counter, index) => {
				const { text } = counter.label;

				const labelEl = isLabel && text && <p className='bBlocksCountersLabel counterLabel' dangerouslySetInnerHTML={{ __html: sanitizeHTML(text) }} />

				return <Counter key={index} attributes={attributes} counter={counter} index={index} itemId={itemId} labelEl={labelEl} />;
			})}
		</div>
	</>;
}