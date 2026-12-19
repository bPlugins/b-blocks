import { prefix } from '../../../utils/data';
import { sanitizeHtml } from '../../../../utils/sanitizeHtml';

const Title = ({ post, attributes }) => {
	const { link, title } = post;
	const { isTitle, isTitleLink, isLinkNewTab } = attributes;

	return isTitle ? <>
		{isTitleLink ?
			<h3 className={`${prefix}ElTitle`}>
				<a href={link} target={isLinkNewTab ? '_blank' : '_self'} rel='noreferrer' dangerouslySetInnerHTML={{ __html: sanitizeHtml(title) }} aria-label={title} />
			</h3> :
			<h3 className={`${prefix}ElTitle`} dangerouslySetInnerHTML={{ __html: sanitizeHtml(title) }} />}
	</> : null;
};
export default Title;