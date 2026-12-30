
import { createRoot } from 'react-dom/client';
import './style.scss';
import Styles from './Components/Common/Styles';
import MediaText from './Components/Frontend/MediaText';

document.addEventListener('DOMContentLoaded', () => {
	const mediaTextSections = document.querySelectorAll('.wp-block-b-blocks-media-text-section[data-attributes]');
	mediaTextSections.forEach(mediaTextSection => {
		let attributes = {};
		try {
			const raw = mediaTextSection.dataset.attributes;
			if (raw && raw !== 'undefined' && raw !== '') {
				attributes = JSON.parse(raw);
			}
		} catch (e) {
			// eslint-disable-next-line no-console
			console.warn('MediaTextSection: Invalid attributes JSON', e);
		}
		const mediaTextHost = mediaTextSection.querySelector('.bBlocksMediaTextSectionInnerBlockContent');
		if (!mediaTextHost) return;

		createRoot(mediaTextSection).render(
			<>
				<Styles attributes={attributes} id={CSS.escape(mediaTextSection.id)} />
				<MediaText attributes={attributes} id={mediaTextSection.id} mediaTextHost={mediaTextHost} />
			</>
		);
		mediaTextSection?.removeAttribute('data-attributes');
	});
});