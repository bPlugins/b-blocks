const MetaReadTime = ({ post, attributes }) => {
	const { readTime } = post;
	const { isMetaReadTime, metaReadTimeIcon, isMetaReadTimeSec, metaReadTimeLabel } = attributes;

	const readTimeText = isMetaReadTimeSec ? `${readTime?.min}:${readTime?.sec}` : readTime?.min;

	return (isMetaReadTime && (readTime?.min || readTime?.sec)) ? <span>
		{metaReadTimeIcon ?
			<img src={metaReadTimeIcon} alt='' /> :
			<span className='dashicons dashicons-clock' />}

		<span>{readTimeText} {metaReadTimeLabel}</span>
	</span> : null;
};
export default MetaReadTime;