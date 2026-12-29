import { sanitizeHtml } from '../../utils/sanitizeHtml';

export const truncate = (str, nu_words) => {
	if (!str) return '';

	const words = str.split(/\s+/);
	const truncatedWords = words.slice(0, nu_words);
	return truncatedWords.join(' ');
};

export const wordCount = content => content ? (content?.replace(/(<([^>]+)>)/gi, '').split(/\s+/) || []).length : 0;

export const renderHTML = raw => <span dangerouslySetInnerHTML={{ __html: sanitizeHtml(raw) }} />;


export const classNames = (...args) => {
	const classes = args.reduce((acc, arg) => {
		if (typeof arg === 'string') {
			acc.push(arg);
		} else if (typeof arg === 'object') {
			Object.entries(arg).forEach(([key, value]) => {
				if (value) {
					acc.push(key);
				}
			});
		}
		return acc;
	}, []);

	return classes.join(' ');
}

export const filterPassword = (posts = [], has_password) => {
	switch (has_password) {
		case 'true':
			return posts?.filter(p => p.password)
		case 'false':
			return posts?.filter(p => !p.password)
		default:
			return posts
	}
}