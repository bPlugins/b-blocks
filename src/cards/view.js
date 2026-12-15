import { createRoot } from 'react-dom/client';

import { sanitizeHTML, sanitizeURL } from '../../../bpl-tools/utils/common';

import './style.scss';
import Style from './Components/Common/Style';
import { prefix } from './utils/data';
import { setGoogleFonts } from '../../../bpl-tools/utils/googleFonts';

// Fonts load from Google Fonts only after an administrator turned on Settings → Privacy → Load Google Fonts (includes/RegisterBlocks.php prints the flag).
setGoogleFonts(Boolean(window.bBlocksGoogleFonts));

document.addEventListener('DOMContentLoaded', () => {
	const cardsEls = document.querySelectorAll('.wp-block-b-blocks-cards');
	cardsEls.forEach(cardEl => {
		const attributes = JSON.parse(cardEl.dataset.attributes);
		const { cards = [], columns, layout, imgPos, isCat, isTitle, titlePos, isDesc } = attributes;


		createRoot(cardEl).render(<>
			<Style attributes={attributes} id={cardEl.id} />

			<div className={`${prefix} ${layout || 'vertical'} columns-${columns.desktop} columns-tablet-${columns.tablet} columns-mobile-${columns.mobile}`}>
				{cards.map((item, index) => {
					const { img, cat, title, desc, link = '' } = item;

					// Components
					// Link to Image or Title and Open link in new tab are bBlocks Pro options: the whole card links, in the same tab.
					const CardTitle = () => isTitle && <h3 className={`${prefix}-cardTitle`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(title) }} />

					const CardImage = () => img?.url && <figure className={`${prefix}-cardImage`}>
						<img src={img.url} alt={img?.alt || img?.title} />

						{'image' === titlePos && <CardTitle />}
					</figure>;

					return <div key={index} id={`${prefix}-card-${index}`}>
						<LinkProvider url={link}>
							<div className={`${prefix}-card ${'bottom' === imgPos ? 'bottomImg' : 'topImg'}`}>
								{'top' === imgPos && <CardImage />}

								<div className='cardDetails'>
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
	});
});

const LinkProvider = ({ url, children }) => {
	if (url) {
		return <a className='cardLink' href={sanitizeURL(url)} target='_self'>{children}</a>
	} else {
		return children;
	}
}