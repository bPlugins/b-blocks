import { prefix } from '../../../utils/data';
import { truncate } from '../../../utils/functions';

const Excerpt = ({ post, attributes }) => {
	const { excerpt, content } = post;
	const { isExcerpt, isExcerptFromContent, excerptLength } = attributes;

	const finalExcerpt = (!isExcerptFromContent && excerpt) ? excerpt : content;
	const excerptContent = -1 === excerptLength ? finalExcerpt : truncate(finalExcerpt, excerptLength);

	return (isExcerpt && finalExcerpt) ? <div className={`${prefix}ElExcerpt ${prefix}InnerContent`} dangerouslySetInnerHTML={{ __html: excerptContent }} /> : null;
};
export default Excerpt;