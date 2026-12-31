import { sanitizeURL } from '../../../../../bpl-tools/utils/common';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';

// One image of the gallery: its link (Link to), the file shown and its size, the caption overlay, and in the editor the
// image's own buttons (renderControls).
const GalleryItem = ({ image, index, place, layout, tiles, tileSpan, isSwiper, eager, files, positions, itemRefs, setLoadedRatios, captionOf, lightboxCaptions, openLightbox, isOwnLightbox, linkTo, isCap, isPreview, isBackend, renderControls, bBlocksTexts }) => {
	const { url = '', alt = '', title = '', caption = '', description = '', sizes = {} } = image;
	const tile = 'mosaic' === layout ? tiles[place % tiles.length] : '';
	const tileClass = { wide: ' bBlockImageGalleryTileWide', tall: ' bBlockImageGalleryTileTall', large: ' bBlockImageGalleryTileLarge' }[tile] || '';
	const imgAlt = alt || title;
	const file = files[index];
	// The caption text of the Caption Source (unused with today's source).
	const sourceText = captionOf ? (image[captionOf] || '') : '';

	const itemStyle = tileSpan || positions[place];
	const itemRef = el => { itemRefs.current[index] = el; };

	// The size of the file shown, so the browser keeps its space before it loads.
	const dimensions = (file.width && file.height) ? { width: file.width, height: file.height } : {};

	// Size data missing: the shape comes from the file once it loads.
	const onLoad = (file.width && file.height) ? undefined : e => e.target.naturalWidth && setLoadedRatios(old => ({ ...old, [index]: e.target.naturalHeight / e.target.naturalWidth }));

	// The shared lightbox: the data the original PHP gallery printed, read by PeekBox (view.js binds this group once for
	// the page).
	const peekbox = {
		'data-peekbox': 'bBlockImageGalleryPreviewBtn',
		'data-src': url,
		'data-thumb': sizes?.thumbnail?.url || url,
		'data-srcset': `${sizes?.large?.url || url} 576w, ${url} 1024w`,
		'data-sizes': '( max-width: 640px ) 640px, 1024px',
		'data-caption': lightboxCaptions[place]
	};

	// Link to: '' = today's (Show Caption and Preview Image decide), none, lightbox (the whole image), media (the file).
	const linkProps = {
		none: {},
		media: { href: sanitizeURL(url) },
		lightbox: { href: sanitizeURL(url), onClick: openLightbox(place) }
	}[linkTo] || (isCap ? {} : { href: '#', ...(isOwnLightbox ? { onClick: openLightbox(place) } : peekbox) });
	// The caption overlay: today's rule (Show Caption and Preview Image), else with Show Caption and a caption text.
	const isOverlay = '' === linkTo ? (isCap && isPreview) : (isCap && !!(captionOf ? sourceText : (alt || title || description)));

	if (isBackend) {
		const media = <>
			<img src={file.src} alt={imgAlt} className='bBlockImageGalleryImg' {...dimensions} onLoad={onLoad} />

			{/* Captions and descriptions are HTML on the page; the editor shows their text (an inert document: no scripts, no
			images), as it never renders HTML from a block. Title and alt are text on both. */}
			{captionOf ? ((isCap && sourceText) && <div className='bBlockImageGalleryImgCaption'>
				<div className='bBlockImageGalleryCaptionContent'>
					<h4>{'caption' === captionOf ? new DOMParser().parseFromString(sourceText, 'text/html').body.textContent : sourceText}</h4>
				</div>
			</div>) : ((isCap && caption) && <div className='bBlockImageGalleryImgCaption'>
				<div className='bBlockImageGalleryCaptionContent'>
					<h4>{new DOMParser().parseFromString(caption, 'text/html').body.textContent}</h4>
					<p>{new DOMParser().parseFromString(description, 'text/html').body.textContent}</p>
				</div>
			</div>)}
		</>;

		return <a ref={itemRef} className={`bBlockImageGalleryImgLink${isSwiper ? ' swiper-slide' : ''}${tileClass}`} style={itemStyle}>
			{renderControls?.(image, index)}

			{media}
		</a>;
	}

	// The other sizes of the same shape (WordPress crops some, e.g. the thumbnail) for the browser to pick from, with
	// `sizes` as WordPress gives it; lazy loading for images not shown when the page opens.
	const srcSet = (file.width && file.height) ? [...new Map(Object.values(sizes || {}).filter(size => size?.url && size?.width && size?.height && 1 >= Math.abs(Math.round(size.width * file.height / file.width) - size.height)).map(size => [size.width, `${size.url} ${size.width}w`])).values()] : [];

	const media = <>
		<img src={file.src} alt={imgAlt} className='bBlockImageGalleryImg' {...dimensions} {...(1 < srcSet.length ? { srcSet: srcSet.join(', '), sizes: `(max-width: ${file.width}px) 100vw, ${file.width}px` } : {})} loading={eager.has(index) ? undefined : 'lazy'} decoding='async' onLoad={onLoad} />

		{isOverlay && <div className='bBlockImageGalleryImgCaption'>
			<div className='bBlockImageGalleryCaptionContent'>
				{captionOf ? (sourceText && ('caption' === captionOf ? <h4 dangerouslySetInnerHTML={{ __html: sanitizeHtml(caption) }} /> : <h4>{sourceText}</h4>)) : <>
					{imgAlt ? <h4 dangerouslySetInnerHTML={{ __html: sanitizeHtml(caption) }} /> : null}
					{description ? <p dangerouslySetInnerHTML={{ __html: sanitizeHtml(description) }} /> : null}
				</>}

				{'' === linkTo && <button className='bBlockImageGalleryPreviewBtn' {...(isOwnLightbox ? { onClick: openLightbox(place) } : peekbox)}>
					<i className='fa fa-eye'></i>{bBlocksTexts.preview || 'Preview'}
				</button>}
			</div>
		</div>}
	</>;

	return <a ref={itemRef} className={`bBlockImageGalleryImgLink${isSwiper ? ' swiper-slide' : ''}${tileClass}`} style={itemStyle} {...linkProps}>
		{media}
	</a>;
};
export default GalleryItem;
