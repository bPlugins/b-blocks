import { useRef } from 'react';

import useFilter from './useFilter';
import usePagination from './usePagination';
import useLayoutBox from './useLayoutBox';
import useFilterAndMore from './useFilterAndMore';
import useSwiper from './useSwiper';
import useLightbox from './useLightbox';
import FilterBar from './FilterBar';
import GalleryGrid from './GalleryGrid';
import Carousel from './Carousel';
import LoadMore from './LoadMore';

const ImageGalleryFrontend = ({ attributes, id = '', isBackend = false, renderControls }) => {
	const { columns = {}, isCap = true, isPreview = true, imageSize = '', isFilter = false, galleryCategories = [], filterOptions = {}, lightbox = {}, captionSource = '', hoverEffect = '', carousel = {}, mosaic = {}, lightboxStyle = {}, bBlocksTexts = {} } = attributes;

	const layout =  ({ hexagon: '', justified: 'masonry' }[attributes.layout] ?? attributes.layout ?? '');
	const linkTo = 'custom' === attributes.linkTo ? 'lightbox' : (attributes.linkTo ?? '');
	const pagination = 'infinite' === attributes.pagination?.type  ? { ...attributes.pagination, type: 'loadMore' } : (attributes.pagination || {});

	const safeUrl = url => {
		const value = 'string' === typeof url ? url.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, '') : ''; // eslint-disable-line no-control-regex -- browsers ignore control characters around a URL
		const scheme = value.replace(/[\t\n\r]/g, '').match(/^([a-z][a-z0-9+.-]*):/i)?.[1].toLowerCase();
		if (scheme) {
			return ['http', 'https', 'ftp', 'ftps', 'mailto', 'news', 'irc', 'irc6', 'ircs', 'gopher', 'nntp', 'feed', 'telnet', 'mms', 'rtsp', 'sms', 'svn', 'tel', 'fax', 'xmpp', 'webcal', 'urn'].includes(scheme) ? value : '';
		}
		return (!value || value.includes(':') || /^[/#?]/.test(value) || /^[a-z0-9-]+?\.php/i.test(value)) ? value : `http://${value}`;
	};
	const images = (Array.isArray(attributes.images) ? attributes.images : []).map(item => {
		// eslint-disable-next-line no-unused-vars
		const { video, customLink, tile, ...image } = (item && 'object' === typeof item) ? item : {};

		return {
			...image,
			url: safeUrl(image.url),
			sizes: Object.fromEntries(Object.entries((image.sizes && 'object' === typeof image.sizes) ? image.sizes : {}).map(([name, size]) => [name, { ...size, url: safeUrl(size?.url) }]))
		};
	});

	const isSwiper = 'carousel' === layout || 'slider' === layout;

	const rootRef = useRef();
	const wrapperRef = useRef();

	const itemRefs = useRef({});
	const swiper = useRef(null);
	const thumbs = useRef(null);

	const { categories, isAll, startCat, activeCat, visible, setChosen } = useFilter({ images, isFilter, galleryCategories, filterOptions });
	const { pageType, btnText, isPaged, pageSize, pageCount, setPages, shown, hasMore } = usePagination({ pagination, isSwiper, visible, activeCat });
	const { files, positions, wrapperHeight, setLoadedRatios, box } = useLayoutBox({ layout, isSwiper, images, imageSize, shown, rootRef, wrapperRef, swiper, thumbs });
	const { announce, onFilter, onMore } = useFilterAndMore({ images, bBlocksTexts, isSwiper, startCat, activeCat, visible, setChosen, isPaged, pageSize, pageCount, setPages, shown, wrapperRef, itemRefs });
	const { isArrows, isDots, swiperEl, thumbsEl, slideKey, canLoop, nav, playing, rtl, autoplayStopped, goTo, onCarouselKey, onSlideFocus, onCarouselFocus } = useSwiper({ carousel, layout, isSwiper, isBackend, shown, box, swiper, thumbs });
	const { captionOf, lightboxCaptions, isOwnLightbox, openLightbox } = useLightbox({ shown, captionSource, linkTo, lightbox, lightboxStyle, bBlocksTexts, id });

	const firstView = isSwiper ? ('slider' === layout ? 1 : Math.max(1, parseInt(columns?.desktop, 10) || 1)) : (isPaged ? pageSize : images.length);
	const eager = new Set(images.map((image, index) => ({ image, index })).filter(({ image }) => !startCat || (Array.isArray(image?.categories) && image.categories.includes(startCat))).slice(0, firstView).map(({ index }) => index));

	const gallery = <GalleryGrid wrapperRef={wrapperRef} eager={eager} columns={columns} layout={layout} hoverEffect={hoverEffect} mosaic={mosaic} isSwiper={isSwiper} wrapperHeight={wrapperHeight} shown={shown} files={files} positions={positions} itemRefs={itemRefs} setLoadedRatios={setLoadedRatios} captionOf={captionOf} lightboxCaptions={lightboxCaptions} openLightbox={openLightbox} isOwnLightbox={isOwnLightbox} linkTo={linkTo} isCap={isCap} isPreview={isPreview} isBackend={isBackend} renderControls={renderControls} bBlocksTexts={bBlocksTexts} />;

	return <div ref={rootRef} className='bBlockImageGalleryNew'>
		{0 < categories.length && <FilterBar categories={categories} isAll={isAll} activeCat={activeCat} allLabel={filterOptions?.allLabel} bBlocksTexts={bBlocksTexts} onFilter={onFilter} />}

		{(0 < categories.length || isPaged) && <div className='bBlockImageGallerySrOnly' aria-live='polite'>{announce}</div>}

		{isSwiper ? <Carousel layout={layout} slideKey={slideKey} swiperEl={swiperEl} thumbsEl={thumbsEl} swiper={swiper} thumbs={thumbs} rtl={rtl} bBlocksTexts={bBlocksTexts} isArrows={isArrows} isDots={isDots} nav={nav} canLoop={canLoop} playing={playing} autoplayStopped={autoplayStopped} goTo={goTo} onCarouselKey={onCarouselKey} onSlideFocus={onSlideFocus} onCarouselFocus={onCarouselFocus} shown={shown} isBackend={isBackend}>
			{gallery}
		</Carousel> : gallery}

		<LoadMore hasMore={hasMore} pageType={pageType} btnText={btnText} bBlocksTexts={bBlocksTexts} onMore={onMore} />
	</div>;
};
export default ImageGalleryFrontend;