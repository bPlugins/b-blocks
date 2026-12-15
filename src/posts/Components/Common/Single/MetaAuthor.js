const MetaAuthor = ({ post, attributes }) => {
	const { author } = post;
	const { name, link } = author || {};
	const { isMetaAuthor } = attributes;

	return (isMetaAuthor && name) ? <span>
		<span className='dashicons dashicons-admin-users' />

		<a href={link} target='_blank' rel='noreferrer' aria-label={name}>{name}</a>
	</span> : null;
};
export default MetaAuthor;