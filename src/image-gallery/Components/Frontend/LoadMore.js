// Pagination controls: the Load more button.
const LoadMore = ({ hasMore, pageType, btnText, bbTexts, onMore }) => <>
	{hasMore && 'loadMore' === pageType && <div className='bBlockImageGalleryLoadMore'>
		<button type='button' className='bBlockImageGalleryLoadMoreBtn' onClick={() => onMore(true)}>{btnText || bbTexts.loadMore || 'Load more'}</button>
	</div>}
</>;
export default LoadMore;
