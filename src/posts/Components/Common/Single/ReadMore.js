import { sanitizeHTML } from '../../../../../../bpl-tools/utils/common';

import { prefix } from '../../../utils/data';
import oldClass from '../../../../utils/oldClass';

const ReadMore = ({ post, attributes }) => {
	const { link } = post;
	const { isReadMore, readMoreLabel, isLinkNewTab } = attributes;

	return isReadMore ? <div className={`${prefix}ElReadMore${oldClass('auto')}`}>
		<a href={link} target={isLinkNewTab ? '_blank' : '_self'} rel='noreferrer' dangerouslySetInnerHTML={{ __html: sanitizeHTML(readMoreLabel) }} aria-label={readMoreLabel} />
	</div> : null;
};
export default ReadMore;