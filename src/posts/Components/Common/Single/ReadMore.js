import { sanitizeHTML } from '../../../../../../bpl-tools/utils/common';

import { prefix } from '../../../utils/data';

const ReadMore = ({ post, attributes }) => {
	const { link } = post;
	const { isReadMore, readMoreLabel, isLinkNewTab } = attributes;

	return isReadMore ? <div className={`${prefix}ElReadMore auto`}>
		<a href={link} target={isLinkNewTab ? '_blank' : '_self'} rel='noreferrer' dangerouslySetInnerHTML={{ __html: sanitizeHTML(readMoreLabel) }} aria-label={readMoreLabel} />
	</div> : null;
};
export default ReadMore;