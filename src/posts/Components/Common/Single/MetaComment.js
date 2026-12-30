import { __ } from '@wordpress/i18n';

const MetaComment = ({ post, attributes }) => {
	const { link, title, commentCount, commentStatus } = post;
	const { isMetaComment } = attributes;

	return (isMetaComment && 'open' === commentStatus) ? <span>
		<span className='dashicons dashicons-admin-comments' />

		<a href={`${link}/#comments`} target='_blank' rel='noreferrer' aria-label={__('Comments of %s', 'b-blocks').replace('%s', () => title)}>{commentCount}</a>
	</span> : null;
};
export default MetaComment;