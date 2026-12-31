const useLightbox = ({ shown, captionSource, linkTo, lightbox, lightboxStyle, bBlocksTexts, id }) => {

	const captionOf = { title: 'title', caption: 'caption', alt: 'alt' }[captionSource];
	const lightboxCaptions = shown.map(({ image }) => (captionOf && 'caption' !== captionOf ? String(image?.[captionOf] || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : (image?.caption || '')));

	const lightboxOptions = lightbox || {};
	const isLightboxOption = false === lightbox?.isCaption || true === lightbox?.isDownload || false === lightbox?.isZoom || false === lightbox?.isSlideshow || false === lightbox?.isFullscreen || false === lightbox?.isThumbs;
	const isLightboxStyle = !!(lightboxStyle?.bg || lightboxStyle?.color || lightboxStyle?.btnBg);
	const isOwnLightbox = 'lightbox' === linkTo || ('' === linkTo && (isLightboxOption || isLightboxStyle));

	const lightboxPlaces = shown.map((_, place) => (['', 'lightbox'].includes(linkTo) ? place : -1)).filter(place => -1 !== place);
	const openLightbox = place => e => {
		e.preventDefault();
		e.stopPropagation();
		const { isCaption, isDownload, isZoom, isSlideshow, isFullscreen, isThumbs } = lightboxOptions;
		const opener = e.currentTarget;
		opener.ownerDocument.defaultView.Peekbox?.open(lightboxPlaces.map(i => {
			const { image } = shown[i];
			const caption = false === isCaption ? '' : lightboxCaptions[i];
	
			return {
				src: image.url,
				type: 'image',
				thumb: image.sizes?.thumbnail?.url || image.url,
				srcset: `${image.sizes?.large?.url || image.url} 576w, ${image.url} 1024w`,
				sizes: '( max-width: 640px ) 640px, 1024px',
				caption
			};
		}), {
			start: Math.max(0, lightboxPlaces.indexOf(place)),
			trigger: opener,
			className: `bBlockImageGalleryLightbox-${id}`,
			sanitize: true,
			labels: bBlocksTexts.lightbox,
			toolbar: { start: ['counter'], center: [], end: [false !== isZoom && 'zoom', false !== isSlideshow && 'slideshow', false !== isFullscreen && 'fullscreen', true === isDownload && 'download', false !== isThumbs && 'thumbnails', 'close'].filter(Boolean) },
			...(false === isThumbs ? { thumbnails: false } : {}),
			...(false === isZoom ? { imageClick: false, wheel: 'navigate' } : {})
		});
	};

	return { captionOf, lightboxCaptions, isOwnLightbox, openLightbox };
};
export default useLightbox;
