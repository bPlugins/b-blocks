import { useState } from 'react';

// Pagination: the images shown of the chosen category (no effects; Load more is handled in useFilterAndMore).
const usePagination = ({ pagination, isSwiper, visible, activeCat }) => {
	// Pagination (Load more): the first `perPage` images of the chosen category, one more page per click. A category
	// change starts again at one page.
	const { type: pageType = '', perPage = 6, btnText = '' } = pagination || {};
	// Not with Carousel or Slider (they show every image of the category).
	const isPaged = !isSwiper && 'loadMore' === pageType;
	const pageSize = Math.max(1, parseInt(perPage, 10) || 6);
	const [pages, setPages] = useState({ cat: null, count: 1 });
	const pageCount = pages.cat === activeCat ? pages.count : 1;
	const shown = isPaged ? visible.slice(0, pageSize * pageCount) : visible;
	const hasMore = shown.length < visible.length;

	return { pageType, btnText, isPaged, pageSize, pageCount, setPages, shown, hasMore };
};
export default usePagination;
