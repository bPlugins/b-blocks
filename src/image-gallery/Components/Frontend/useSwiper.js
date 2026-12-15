import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Carousel / Slider. Swiper moves the slides around (loop), so a new set of slides (filter, images changed in the editor)
// gets new containers (their key) instead of React reordering moved nodes; each settings change starts Swiper again
// at the image shown.
const useSwiper = ({ carousel, layout, isSwiper, isBackend, shown, box, swiper, thumbs }) => {
	// Carousel (images per view = Columns) and Slider (one image, thumbnails under it): Swiper 11 (swiper.js). The page
	// loads it only for these layouts, once for every gallery (window.bBlocksIgSwiper); the editor bundle imports it. Unset options: no autoplay (3s delay, paused on hover), no loop, 500ms, arrows, dots on the Carousel only.
	const { isAutoplay = false, delay = 3000, isLoop = false, speed = 500, isArrows = true, isDots = 'carousel' === layout, isPauseOnHover = true } = carousel || {};
	const delayMs = Math.max(1000, parseInt(delay, 10) || 3000);
	const speedMs = Number.isFinite(parseInt(speed, 10)) ? Math.max(0, parseInt(speed, 10)) : 500;

	const [swiperLib, setSwiperLib] = useState(() => window.bBlocksIgSwiper);
	useEffect(() => {
		isSwiper && !swiperLib && import(/* webpackChunkName: "image-gallery/swiper-lazy" */ '../../swiper').then(() => setSwiperLib(window.bBlocksIgSwiper));
	}, [isSwiper]);

	const swiperEl = useRef();
	const thumbsEl = useRef();
	const slideKey = `${layout}:${shown.map(({ index }) => index).join(',')}`;
	const cols = 'slider' === layout ? 1 : (box?.cols || 1);
	const slideGap = box?.gap || 0;
	// Loop needs more images than fit in view (else Swiper turns it off with a warning), e.g. a short filter category.
	const canLoop = isLoop && shown.length > cols;
	// The image shown (its place in `shown`), the dot shown as active, the number of dots, and whether the first / last
	// position is reached (arrows of a carousel without loop).
	const [nav, setNav] = useState({ index: 0, snap: 0, count: 0, begin: true, end: true });
	// playing: null without autoplay (none set, editor, reduced motion), else whether it runs.
	const [playing, setPlaying] = useState(null);
	const [rtl, setRtl] = useState(false);
	const lastSlide = useRef({ key: '', index: 0 });
	// Autoplay stopped by the visitor (focus or the button): it stays stopped when Swiper starts again (filter, resize).
	const autoplayStopped = useRef(false);

	useLayoutEffect(() => {
		const el = swiperEl.current;
		const win = el?.ownerDocument.defaultView;
		const { Swiper, Autoplay } = swiperLib || {};
		if (!isSwiper || !el || !win || !Swiper || !box) {
			return;
		}
		// Reduced motion: no autoplay, no sliding animation. Editor: no autoplay, no dragging (the image buttons stay usable).
		const reduced = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const auto = isAutoplay && !isBackend && !reduced;
		const startAt = lastSlide.current.key === slideKey ? Math.min(lastSlide.current.index, shown.length - 1) : 0;

		const instance = new Swiper(el, {
			modules: auto ? [Autoplay] : [],
			slidesPerView: cols,
			spaceBetween: slideGap,
			loop: canLoop,
			speed: reduced ? 0 : speedMs,
			autoHeight: 'slider' === layout,
			autoplay: auto ? { delay: delayMs, pauseOnMouseEnter: isPauseOnHover, disableOnInteraction: false } : false,
			allowTouchMove: !isBackend,
			resizeObserver: false,
			watchSlidesProgress: true,
			initialSlide: Math.max(0, startAt)
		});
		swiper.current = instance;

		const update = () => {
			lastSlide.current = { key: slideKey, index: instance.realIndex };
			setNav({ index: instance.realIndex, snap: canLoop ? instance.realIndex : instance.snapIndex, count: canLoop ? instance.slides.length : instance.snapGrid.length, begin: instance.isBeginning, end: instance.isEnd });
		};
		instance.on('realIndexChange snapIndexChange snapGridLengthChange slidesLengthChange fromEdge reachBeginning reachEnd', update);
		instance.on('autoplayStart', () => setPlaying(true));
		instance.on('autoplayStop', () => setPlaying(false));
		if (auto && autoplayStopped.current) {
			instance.autoplay.stop();
		}
		update();
		setPlaying(auto ? !!instance.autoplay?.running : null);
		setRtl(!!instance.rtl);

		// Slider: the thumbnails follow the main slider (on realIndexChange, which comes after Swiper has moved looped slides);
		// a thumbnail click moves the main slider. The thumbnails do not loop, so nothing is echoed back.
		if ('slider' === layout && thumbsEl.current) {
			thumbs.current = new Swiper(thumbsEl.current, { slidesPerView: 'auto', spaceBetween: slideGap || 10, speed: reduced ? 0 : 300, allowTouchMove: !isBackend, resizeObserver: false, watchSlidesProgress: true });
			instance.on('realIndexChange', () => {
				const thumb = thumbs.current?.slides?.[instance.realIndex];
				if (thumb && !thumb.classList.contains('swiper-slide-fully-visible')) {
					thumbs.current.slideTo(instance.realIndex);
				}
			});
		}

		return () => {
			thumbs.current?.destroy(true, true);
			instance.destroy(true, true);
			thumbs.current = null;
			swiper.current = null;
		};
	}, [isSwiper, layout, slideKey, cols, slideGap, canLoop, speedMs, isAutoplay, delayMs, isPauseOnHover, isBackend, !!box, !!swiperLib]);

	const goTo = i => (canLoop ? swiper.current?.slideToLoop(i) : swiper.current?.slideTo(i));

	// Keyboard: the left and right arrow keys move the carousel while the focus is in it (swapped on right-to-left pages).
	const onCarouselKey = e => {
		if (!swiper.current || !['ArrowLeft', 'ArrowRight'].includes(e.key)) {
			return;
		}
		e.preventDefault();
		('ArrowRight' === e.key) !== rtl ? swiper.current.slideNext() : swiper.current.slidePrev();
	};

	// A link or thumbnail reached with Tab: brought into view by Swiper (not by the browser scrolling the clipped box).
	const onSlideFocus = instance => e => {
		e.currentTarget.scrollLeft = 0;
		const slide = e.target.closest?.('.swiper-slide');
		if (!instance.current || !slide || slide.classList.contains('swiper-slide-fully-visible')) {
			return;
		}
		instance.current.params.loop ? instance.current.slideToLoop(parseInt(slide.dataset.swiperSlideIndex, 10) || 0) : instance.current.slideTo(instance.current.slides.indexOf(slide));
	};

	// Autoplay stops once the focus comes into the carousel (an arrow, a dot, an image), and starts again only with the Play
	// button, as in the WAI-ARIA carousel pattern. (Hover only pauses it: Swiper's Pause on hover.)
	const onCarouselFocus = e => {
		if (swiper.current?.autoplay?.running && !e.target.closest?.('.bBlockImageGalleryPlayPause')) {
			autoplayStopped.current = true;
			swiper.current.autoplay.stop();
		}
	};

	return { isArrows, isDots, swiperEl, thumbsEl, slideKey, canLoop, nav, playing, rtl, autoplayStopped, goTo, onCarouselKey, onSlideFocus, onCarouselFocus };
};
export default useSwiper;
