import { useEffect } from 'react';
import { withSelect } from '@wordpress/data';
import { useBlockProps } from '@wordpress/block-editor';
const { dateI18n } = wp.date;

import { tabController } from '../../../../../bpl-tools/utils/functions';

import Settings from './Settings/Settings';
import Loading from './Loading';
import NoPosts from './NoPosts';
import { filterPassword, wordCount } from '../../utils/functions';
import Posts from './Posts';

const Edit = props => {
	const { attributes, setAttributes, clientId, isSelected, posts, taxOfPostType } = props;
	const blockProps = useBlockProps();


	useEffect(() => tabController(), [isSelected]);
	useEffect(() => setAttributes({ paginationCurrentPage: 1 }), []);

	const id = `block-${clientId}`;

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} posts={posts} taxOfPostType={taxOfPostType} />

		{!posts ?
			<Loading /> :

			posts?.length ?
				<div {...blockProps}>
					<Posts posts={posts} attributes={attributes} setAttributes={setAttributes} id={id} />
				</div> :

				<NoPosts />}
	</>
}
export default withSelect((select, { attributes }) => {
	// getEntityRecords/getEntityRecord: getUsers, getTaxonomies, getMedia and getComments are deprecated.
	const { getEntityRecords, getEntityRecord } = select('core');

	const { selectedCategories = [], isPostsPerPageAll, postsPerPage, postsOrderBy, postsOrder, postsOffset = 0 } = attributes;
	const { postType } = attributes;
	const fImgSize = 'full';
	const metaDateFormat = 'M j, Y';

	// Query Filter
	const catsFilter = 'post' === postType ? { categories: selectedCategories } : {};

	// Post Query
	const query = {
		...catsFilter,
		per_page: isPostsPerPageAll ? -1 : postsPerPage, // -1 to display all
		orderby: postsOrderBy,
		order: postsOrder,
		offset: isPostsPerPageAll ? 0 : postsOffset,
		status: 'publish'
	}

	// Arranged Posts
	const getTaxonomy = slug => getEntityRecords('taxonomy', slug, { per_page: -1, context: 'view' });

	const imageBySize = (id, size) => {
		const media = getEntityRecord('postType', 'attachment', id, { context: 'view' });
		const mediaUrl = media?.media_details?.sizes?.[size]?.source_url || media?.source_url;
		return { url: mediaUrl?.replace(/<[^>]+>/g, ''), alt: media?.alt_text }
	};
	// View context: the edit context needs moderate_comments, so Authors and Contributors got an error.
	const commentsById = id => getEntityRecords('root', 'comment', { per_page: -1, context: 'view' })?.filter(({ post }) => id === post);

	const taxOfPostType = getEntityRecords('root', 'taxonomy', { per_page: -1 })?.filter(tax => tax.types.includes(postType) && tax.slug !== 'category')?.map(({ name, slug, rest_base }) => ({ name, slug, rest_base }));

	const arrangedPosts = (posts) => {
		return posts?.map(post => {
			const { id, link, slug: name, featured_media, title, excerpt, author, categories, content, date, date_gmt, modified, modified_gmt, comment_status, status } = post;
			const thumbnail = imageBySize(featured_media, fImgSize);

			const taxonomies = {};
			taxOfPostType?.map(t => {
				const links = getTaxonomy(t.slug)
					?.filter(tf => post[t.rest_base]
						?.includes(tf.id))
					?.map(td => `<a href='${td.link}' rel='${t.slug}'>${td.name}</a>`);

				taxonomies[t.slug] = links?.join('')
			});

			const plainContent = content?.raw?.replace(/(<([^>]+)>)/gi, '');
			const categoriesLink = categories?.length ? getTaxonomy('category')?.filter(c => categories?.includes(c.id))?.map(c => `<a href='${c.link}' rel='category tag'>${c.name}</a>`) : [];

			// View context: the edit context needs list_users, so Editors, Authors and Contributors got a 403.
			const authorInfo = getEntityRecords('root', 'user', { who: 'authors', per_page: -1, context: 'view' })?.map(({ id, name, link }) => ({ id, name, link }))?.find(a => a.id === author);

			return {
				id,
				link,
				name,
				thumbnail,
				title: title?.rendered,
				excerpt: excerpt?.raw?.replace(/(<([^>]+)>)/gi, '')?.trim(),
				content: plainContent,
				author: authorInfo,
				date: dateI18n(metaDateFormat, new Date(date)),
				dateGMT: date_gmt,
				modifiedDate: modified,
				modifiedDateGMT: modified_gmt,
				commentCount: commentsById(id)?.length,
				commentStatus: comment_status,
				categories: {
					coma: categoriesLink?.join(', '),
					space: categoriesLink?.join(' ')
				},
				taxonomies,
				readTime: {
					min: Math.floor(wordCount(plainContent) / 200),
					sec: Math.floor((wordCount(plainContent) % 200) / (200 / 60))
				},
				status
			};
		})
	}

	// Pagination is a bBlocks Pro option: the preview lists the same posts as the page.
	const posts = filterPassword(getEntityRecords('postType', postType, query), 'false');

	return {
		posts: arrangedPosts(posts),

		taxOfPostType,

		media: id => getEntityRecord('postType', 'attachment', id, { context: 'view' })
	};
})(Edit);
