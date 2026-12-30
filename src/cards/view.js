import { createRoot } from 'react-dom/client';

import { sanitizeHTML, sanitizeURL } from '../../../bpl-tools/utils/common';

import './style.scss';
import Style from './Components/Common/Style';
import { prefix } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';
import oldClass from '../utils/oldClass';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(true === window.bBlocksGoogleFonts);

document.addEventListener('DOMContentLoaded', () => {
	const cardsEls = document.querySelectorAll('.wp-block-b-blocks-cards[data-attributes]');
	cardsEls.forEach(cardEl => {
		try {
			const attributes = JSON.parse(cardEl.dataset.attributes);
			const { cards = [], columns, layout, imgPos, isCat, isTitle, titlePos, isDesc } = attributes;


			// The items' ids (#bBlocksCards-card-0…): a page can hold several of these blocks, so only the first one keeps the short ids.
			const itemId = cardEl === cardsEls[0] ? `${prefix}-card` : `${cardEl.id}-card`;

			createRoot(cardEl).render(<>
				<Style attributes={attributes} id={cardEl.id} itemId={itemId} />

				<div className={`${prefix} ${prefix}-${layout || 'vertical'}${oldClass(layout || 'vertical')} bBlocksColumns-${columns.desktop} bBlocksColumnsTablet-${columns.tablet} bBlocksColumnsMobile-${columns.mobile}${oldClass(`columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}`)}`}>
					{cards.map((item, index) => {
						const { img, cat, title, desc, link = '' } = item;

						// Components
						// Link to Image or Title and Open link in new tab are bBlocks Pro options: the whole card links, in the same tab.
						const CardTitle = () => isTitle && <h3 className={`${prefix}-cardTitle`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(title) }} />

						const CardImage = () => img?.url && <figure className={`${prefix}-cardImage`}>
							<img src={img.url} alt={img?.alt || img?.title} />

							{'image' === titlePos && <CardTitle />}
						</figure>;

						return <div key={index} id={`${itemId}-${index}`}>
							<LinkProvider url={link}>
								<div className={`${prefix}-card ${prefix}-${'bottom' === imgPos ? 'bottomImg' : 'topImg'}${oldClass('bottom' === imgPos ? 'bottomImg' : 'topImg')}`}>
									{'top' === imgPos && <CardImage />}

									<div className={`bBlocksCards-cardDetails${oldClass('cardDetails')}`}>
										{isCat && <h6 className={`${prefix}-cardCategory`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(cat) }} />}

										{'content' === titlePos && <CardTitle />}

										{isDesc && <p className={`${prefix}-cardDescription`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(desc) }} />}
									</div>

									{'bottom' === imgPos && <CardImage />}
								</div>
							</LinkProvider>
						</div>;
					})}
				</div>
			</>);

			cardEl?.removeAttribute('data-attributes');
		} catch (e) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(e);
		}
	});
});

const LinkProvider = ({ url, children }) => {
	if (url) {
		return <a className={`bBlocksCards-cardLink${oldClass('cardLink')}`} href={sanitizeURL(url)} target='_self'>{children}</a>
	} else {
		return children;
	}
}