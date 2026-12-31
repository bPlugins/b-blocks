import { createRoot } from 'react-dom/client';

import './style.scss';
import Style from './Components/Common/Style';
import SkillBar from './Components/Frontend/SkillBar';

document.addEventListener('DOMContentLoaded', () => {
	const skillBarEls = document.querySelectorAll('.wp-block-b-blocks-skill-bar[data-attributes]');

	skillBarEls.forEach(skillBarEl => {
		try {
			const attributes = JSON.parse(skillBarEl.dataset.attributes);

			createRoot(skillBarEl).render(<>
				<Style attributes={attributes} id={skillBarEl.id} />

				<SkillBar attributes={attributes} />
			</>);

			skillBarEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});
