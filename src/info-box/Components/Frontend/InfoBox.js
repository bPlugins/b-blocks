import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

import { prefix } from '../../utils/data';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import oldClass from '../../../utils/oldClass';

const InfoBox = ({ attributes }) => {
	const { isIcon, icon, title, isDesc, desc, isBtn, btn, btnLink, isLinkNewTab } = attributes;

	return <div className={prefix}>
		{isIcon && icon?.class && <div className={`bBlocksInfoBoxIcon${oldClass('infoBoxIcon')}`}><i className={icon?.class}></i></div>}

		{title && <h3 className={`bBlocksInfoBoxTitle${oldClass('infoBoxTitle')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(title) }} />}

		{isDesc && desc && <p className={`bBlocksInfoBoxDescription${oldClass('infoBoxDescription')}`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(desc) }} />}

		{isBtn && btn && <a className={`bBlocksInfoBoxButton${oldClass('infoBoxButton')}`} href={sanitizeURL(btnLink)} target={isLinkNewTab ? '_blank' : ''} rel='noreferrer noopener' dangerouslySetInnerHTML={{ __html: sanitizeHtml(btn) }} />}
	</div>;
}
export default InfoBox;