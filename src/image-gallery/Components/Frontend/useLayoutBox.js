import { useLayoutEffect, useState } from 'react';

// Layout measurement (Masonry, Carousel, Slider): the wrapper width and the columns, gap and image padding its CSS gives,
// measured after every render and on resize; the file and size of each image; the Masonry positions.
const useLayoutBox = ({ layout, isSwiper, images, imageSize, shown, rootRef, wrapperRef, swiper, thumbs }) => {
	// Masonry, Carousel: the wrapper width and the columns, gap and image padding its CSS gives at the current screen size.
	const [box, setBox] = useState(null);
	// height / width of images whose size data is missing, from the loaded file.
	const [loadedRatios, setLoadedRatios] = useState({});

	const measure = () => {
		const el = wrapperRef.current;
		if (!el) {
			return;
		}
		const win = el.ownerDocument.defaultView;
		const style = win.getComputedStyle(el);
		const item = el.querySelector('.bBlockImageGalleryImgLink');
		const itemStyle = item ? win.getComputedStyle(item) : null;
		const next = {
			width: el.clientWidth,
			cols: Math.max(1, parseInt(style.getPropertyValue('--bBlockImageGalleryCols'), 10) || 1),
			// Carousel / Slider: the gap is the row gap of the one-row track (Style.js), as Swiper puts its own space between slides.
			gap: parseFloat(isSwiper ? style.rowGap : style.columnGap) || 0,
			padX: itemStyle ? parseFloat(itemStyle.paddingLeft) + parseFloat(itemStyle.paddingRight) : 0,
			padY: itemStyle ? parseFloat(itemStyle.paddingTop) + parseFloat(itemStyle.paddingBottom) : 0
		};
		setBox(old => JSON.stringify(old) === JSON.stringify(next) ? old : next);
	};

	// After every render (the editor changes the CSS with the settings) and on every resize, before the browser paints.
	const isMeasured = 'masonry' === layout || isSwiper;
	useLayoutEffect(() => {
		isMeasured && measure();
	});
	// Subscribed again when the layout changes between Masonry and Carousel / Slider, as `measure` reads `isSwiper`.
	useLayoutEffect(() => {
		const win = rootRef.current?.ownerDocument.defaultView;
		if (!isMeasured || !win) {
			return;
		}
		const onResize = () => {
			measure();
			swiper.current?.update();
			thumbs.current?.update();
		};
		const observer = new win.ResizeObserver(onResize);
		observer.observe(rootRef.current);
		win.addEventListener('resize', onResize);

		return () => {
			observer.disconnect();
			win.removeEventListener('resize', onResize);
		};
	}, [isMeasured, isSwiper]);

	// The file shown for each image (the chosen size, else today's full url) and its height / width, known before it loads.
	const files = images.map((image, index) => {
		const { url = '', sizes = {} } = image;
		const size = (imageSize && sizes?.[imageSize]?.url) ? sizes[imageSize] : { ...sizes?.full, url };
		const width = parseInt(size?.width, 10) || 0;
		const height = parseInt(size?.height, 10) || 0;

		return { src: size.url, width, height, ratio: (width && height) ? height / width : (loadedRatios[index] || 1) };
	});

	// Masonry positions of the shown images: each, in order, goes to the shortest column.
	let positions = [];
	let wrapperHeight;
	if ('masonry' === layout && box) {
		const colWidth = (box.width - ((box.cols - 1) * box.gap)) / box.cols;
		const colHeights = Array(box.cols).fill(0);
		positions = shown.map(({ index }) => files[index]).map(({ ratio }) => {
			const col = colHeights.indexOf(Math.min(...colHeights));
			const itemHeight = ((colWidth - box.padX) * ratio) + box.padY;
			const position = { position: 'absolute', top: colHeights[col], insetInlineStart: col * (colWidth + box.gap), width: colWidth, height: itemHeight };
			colHeights[col] += itemHeight + box.gap;
			return position;
		});
		wrapperHeight = shown.length ? Math.max(...colHeights) - box.gap : 0;
	}

	return { box, files, positions, wrapperHeight, setLoadedRatios };
};
export default useLayoutBox;
