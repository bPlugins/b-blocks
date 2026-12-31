// Carousel / Slider (useSwiper): the slides (the gallery, as children), the arrows, the autoplay Play / Pause button, the
// dots, and the Slider's thumbnails.
const Carousel = ({ children, layout, slideKey, swiperEl, thumbsEl, swiper, thumbs, rtl, bBlocksTexts, isArrows, isDots, nav, canLoop, playing, autoplayStopped, goTo, onCarouselKey, onSlideFocus, onCarouselFocus, shown, isBackend }) => <>
	<div className={`bBlockImageGalleryCarouselArea${rtl ? ' bBlockImageGalleryRtl' : ''}`} role='region' aria-roledescription={bBlocksTexts.carousel || 'carousel'} aria-label={bBlocksTexts.gallery || 'Image gallery'} onKeyDown={onCarouselKey} onFocus={onCarouselFocus}>
		<div key={slideKey} ref={swiperEl} className={`bBlockImageGalleryCarousel swiper${'slider' === layout ? ' bBlockImageGallerySlider' : ''}`} onFocus={onSlideFocus(swiper)}>
			{children}
		</div>

		{isArrows && 1 < nav.count && <>
			<button type='button' className='bBlockImageGalleryArrow bBlockImageGalleryArrowPrev' aria-label={bBlocksTexts.prev || 'Previous image'} disabled={!canLoop && nav.begin} onClick={() => swiper.current?.slidePrev()}>
				<svg viewBox='0 0 24 24' width='20' height='20' aria-hidden='true' focusable='false'><path d='M15 5l-7 7 7 7' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round' /></svg>
			</button>
			<button type='button' className='bBlockImageGalleryArrow bBlockImageGalleryArrowNext' aria-label={bBlocksTexts.next || 'Next image'} disabled={!canLoop && nav.end} onClick={() => swiper.current?.slideNext()}>
				<svg viewBox='0 0 24 24' width='20' height='20' aria-hidden='true' focusable='false'><path d='M9 5l7 7-7 7' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round' /></svg>
			</button>
		</>}

		{/* Autoplay: a button to stop and start it. */}
		{null !== playing && <button type='button' className='bBlockImageGalleryPlayPause' aria-label={playing ? (bBlocksTexts.pause || 'Pause autoplay') : (bBlocksTexts.play || 'Play autoplay')} onClick={() => {
			autoplayStopped.current = playing;
			playing ? swiper.current?.autoplay?.stop() : swiper.current?.autoplay?.start();
		}}>
			{playing ? <svg viewBox='0 0 24 24' width='14' height='14' aria-hidden='true' focusable='false'><path d='M7 5h3v14H7zM14 5h3v14h-3z' fill='currentColor' /></svg> : <svg viewBox='0 0 24 24' width='14' height='14' aria-hidden='true' focusable='false'><path d='M8 5l11 7-11 7z' fill='currentColor' /></svg>}
		</button>}
	</div>

	{isDots && 1 < nav.count && <div className='bBlockImageGalleryDots'>
		{Array.from({ length: nav.count }, (_, i) => <button key={i} type='button' className={`bBlockImageGalleryDot${i === nav.snap ? ' bBlockImageGalleryActive' : ''}`} aria-label={(bBlocksTexts.goTo || 'Go to image %d').replace('%d', i + 1)} aria-current={i === nav.snap ? 'true' : undefined} onClick={() => goTo(i)} />)}
	</div>}

	{/* Slider: thumbnails (the image's small size), the shown one marked with aria-current. */}
	{'slider' === layout && <div key={`thumbs-${slideKey}`} ref={thumbsEl} className='bBlockImageGalleryThumbs swiper' onFocus={e => { onCarouselFocus(e); onSlideFocus(thumbs)(e); }} onKeyDown={onCarouselKey}>
		<div className='swiper-wrapper'>
			{shown.map(({ image, index }, place) => {
				const thumb = image.sizes?.thumbnail?.url ? image.sizes.thumbnail : (image.sizes?.medium?.url ? image.sizes.medium : { url: image.url });
				return <button key={index} type='button' className='bBlockImageGalleryThumb swiper-slide' aria-label={(bBlocksTexts.goTo || 'Go to image %d').replace('%d', place + 1)} aria-current={place === nav.index ? 'true' : undefined} onClick={() => goTo(place)}>
					<img src={thumb.url} alt='' width={thumb.width} height={thumb.height} loading={isBackend ? undefined : 'lazy'} />
				</button>;
			})}
		</div>
	</div>}
</>;
export default Carousel;
