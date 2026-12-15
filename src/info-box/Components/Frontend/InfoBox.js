import { sanitizeURL } from '../../../../../bpl-tools/utils/common';

import { prefix } from '../../utils/data';

const InfoBox = ({ attributes }) => {
	const { isIcon, icon, title, isDesc, desc, isBtn, btn, btnLink, isLinkNewTab } = attributes;

	return <div className={prefix}>
		{isIcon && icon?.class && <div className='infoBoxIcon'><i className={icon?.class}></i></div>}

		{title && <h3 className='infoBoxTitle' dangerouslySetInnerHTML={{ __html: title }} />}

		{isDesc && desc && <p className='infoBoxDescription' dangerouslySetInnerHTML={{ __html: desc }} />}

		{isBtn && btn && <a className='infoBoxButton' href={sanitizeURL(btnLink)} target={isLinkNewTab ? '_blank' : ''} rel='noreferrer noopener' dangerouslySetInnerHTML={{ __html: btn }} />}
	</div>;
}
export default InfoBox;