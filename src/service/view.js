import { createRoot } from 'react-dom/client';

import { sanitizeHTML, sanitizeURL } from '../../../bpl-tools/utils/common';

import Style from './Components/Common/Style';
import Service from './Components/Common/Service';
import oldClass from '../utils/oldClass';

document.addEventListener('DOMContentLoaded', () => {
	const serviceEls = document.querySelectorAll('.wp-block-b-blocks-service[data-attributes]');
	serviceEls.forEach(serviceEl => {
		try {
			const attributes = JSON.parse(serviceEl.dataset.attributes);
			const { isTitle, title, isDesc, desc, link, linkIn } = attributes;

			createRoot(serviceEl).render(<>
				<Style attributes={attributes} id={serviceEl.id} />

				<Service attributes={attributes}>
					{isTitle && title && <>
						{'title' === linkIn && link ?
							<a href={sanitizeURL(link)}><h3 className={`bBlocksServiceTitle${oldClass('title')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(title) }} /></a> :
							<h3 className={`bBlocksServiceTitle${oldClass('title')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(title) }} />}
					</>}

					{isDesc && desc && <p className={`bBlocksServiceDescription${oldClass('description')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(desc) }} />}
				</Service>
			</>);

			serviceEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});