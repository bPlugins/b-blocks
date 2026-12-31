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
	const allButtonGroupEls = document.querySelectorAll('.wp-block-b-blocks-button-group[data-attributes]');
	allButtonGroupEls.forEach(buttonGroupEl => {
		try {
			const attributes = JSON.parse(buttonGroupEl.dataset.attributes);
			const { btnType, btnOne, btnOneLink, btnTwo, btnTwoLink, isSep, sepType, sepText, sepIcon, layout = 'row' } = attributes;

			createRoot(buttonGroupEl).render(<>
				<Style attributes={attributes} id={buttonGroupEl.id} />

				<div className={`${prefix} ${prefix}Layout-${layout}${oldClass(`layout-${layout}`)}`}>
					<div className={`bBlocksBtn bBlocksFirstBtn${oldClass('firstBtn')}`}>
						<a className={`bBlocksBtnOne${oldClass(`btnOne btn-${btnType}`)}`} href={sanitizeURL(btnOneLink)} dangerouslySetInnerHTML={{ __html: sanitizeHTML(btnOne) }} />

					</div>

					{isSep && <div className={`bBlocksBtnSeparator${oldClass('btnSeparator')}`}>
						{'text' === sepType ? <span>{sepText}</span> : 'icon' === sepType && sepIcon?.class ? <i className={sepIcon?.class}></i> : ''}
					</div>}

					<div className={`bBlocksBtn bBlocksSecondBtn${oldClass('secondBtn')}`}>
						<a className={`bBlocksBtnTwo${oldClass(`btnTwo btn-${btnType}`)}`} href={sanitizeURL(btnTwoLink)} dangerouslySetInnerHTML={{ __html: sanitizeHTML(btnTwo) }} />
					</div>
				</div>
			</>);

			buttonGroupEl?.removeAttribute('data-attributes');
		} catch (error) {
			// Settings that can't be read stop only this block, not the ones after it.
			// eslint-disable-next-line no-console
			console.error(error);
		}
	});
});