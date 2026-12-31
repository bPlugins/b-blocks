import { useLayoutEffect, useRef, useState } from 'react';

// What a filter click and the Load more button do: remember where the shown images are, change the category or the page,
// say how many images are shown (live region), animate the change, and move the focus to the first new image after Load
// more. The effects run in this order: the animation before the focus (focusing can scroll the page).
const useFilterAndMore = ({ images, bBlocksTexts, isSwiper, startCat, activeCat, visible, setChosen, isPaged, pageSize, pageCount, setPages, shown, wrapperRef, itemRefs }) => {
	// Polite live region: the number of images after a filter click or a new page (empty until then).
	const [announce, setAnnounce] = useState('');
	// Load more button: focus goes to the first new image (its place in `shown`).
	const focusPlace = useRef(null);

	// FLIP animation of a filter change: each shown image's box before the change, by its index in `images`.
	const boxesBefore = useRef(null);

	// After a filter change or a new page, before the browser paints: images that stay slide from their old place, new
	// ones fade in. Off for visitors who ask for reduced motion.
	useLayoutEffect(() => {
		const before = boxesBefore.current;
		boxesBefore.current = null;
		const win = wrapperRef.current?.ownerDocument.defaultView;
		// Not in a Carousel or Slider: its slides start again at the first image.
		if (!before || !win || isSwiper || win.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			return;
		}
		shown.forEach(({ index }) => {
			const el = itemRefs.current[index];
			if (!el?.animate) {
				return;
			}
			const now = el.getBoundingClientRect();
			const old = before[index];
			if (!old) {
				el.animate([{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
			} else if (old.left !== now.left || old.top !== now.top || old.width !== now.width || old.height !== now.height) {
				el.animate([{ transformOrigin: '0 0', transform: `translate(${old.left - now.left}px, ${old.top - now.top}px) scale(${old.width / now.width}, ${old.height / now.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 300, easing: 'ease-out' });
			}
		});
	}, [activeCat, pageCount]);

	// Load more button: the first new image takes the focus (made focusable when it is not a link).
	useLayoutEffect(() => {
		const el = null !== focusPlace.current ? itemRefs.current[shown[focusPlace.current]?.index] : null;
		focusPlace.current = null;
		if (el) {
			el.hasAttribute('href') || el.setAttribute('tabindex', '-1');
			el.focus();
		}
	}, [pageCount]);

	const onFilter = slug => {
		boxesBefore.current = Object.fromEntries(shown.map(({ index }) => [index, itemRefs.current[index]?.getBoundingClientRect()]).filter(([, rect]) => rect));
		setChosen({ slug, start: startCat });
		const total = images.filter(image => !slug || (Array.isArray(image?.categories) && image.categories.includes(slug))).length;
		setAnnounce((bBlocksTexts.shown || 'Images shown: %1$d of %2$d').replace('%1$d', isPaged ? Math.min(total, pageSize) : total).replace('%2$d', total));
	};

	const onMore = fromButton => {
		boxesBefore.current = Object.fromEntries(shown.map(({ index }) => [index, itemRefs.current[index]?.getBoundingClientRect()]).filter(([, rect]) => rect));
		focusPlace.current = fromButton ? shown.length : null;
		setPages({ cat: activeCat, count: pageCount + 1 });
		setAnnounce((bBlocksTexts.shown || 'Images shown: %1$d of %2$d').replace('%1$d', Math.min(visible.length, pageSize * (pageCount + 1))).replace('%2$d', visible.length));
	};

	return { announce, onFilter, onMore };
};
export default useFilterAndMore;
