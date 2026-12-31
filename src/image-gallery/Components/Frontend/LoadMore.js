// Pagination controls: the Load more button.
const LoadMore = ({ hasMore, pageType, btnText, bBlocksTexts, onMore }) => <>
	{hasMore && 'loadMore' === pageType && <div className='bBlockImageGalleryLoadMore'>
		<button type='button' className='bBlockImageGalleryLoadMoreBtn' onClick={() => onMore(true)}>{btnText || bBlocksTexts.loadMore || 'Load more'}</button>
	</div>}
</>;
export default LoadMore;
