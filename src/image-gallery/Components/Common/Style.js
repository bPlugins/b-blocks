import { getBackgroundCSS, getBorderBoxCSS, getBorderCSS, getBoxCSS, getMultiShadowCSS, getShadowCSS, getSpaceCSS, getTypoCSS, isValidCSS } from '../../../../../bpl-tools/utils/getCSS';
import { generateCSS } from '../../../../../bpl-tools/Advanced/generateCSS';
import { sanitizeCSSValue } from '../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id, isBackend = false }) => {

	const { columns = {}, imgPadding = {}, imgBorder = {}, imgShadow = {}, capAlign, capColor, capTitleTypo = {}, capDescTypo = {}, layout: savedLayout = '', gap = {}, rowHeight = {}, hoverEffect = '', imgStyle = {}, overlayStyle = {}, filterStyle = {}, loadMoreStyle = {}, carouselStyle = {}, lightboxStyle = {}, advanced = {}, mosaic = {} } = JSON.parse(JSON.stringify(attributes, (key, value) => 'string' === typeof value ? value.replace(/[{}<>]/g, '') : value));

	const imgLinkSl = `#${id} .bBlockImageGalleryWrapper .bBlockImageGalleryImgLink`;
	const imgCaptionSl = `${imgLinkSl} .bBlockImageGalleryImgCaption`;
	const wrapperSl = `#${id} .bBlockImageGalleryWrapper`;
	const filterSl = `#${id} .bBlockImageGalleryFilter`;
	const filterBtnSl = `${filterSl} .bBlockImageGalleryFilterBtn`;
	const moreSl = `#${id} .bBlockImageGalleryLoadMore`;
	const moreBtnSl = `${moreSl} .bBlockImageGalleryLoadMoreBtn`;
	const areaSl = `#${id} .bBlockImageGalleryCarouselArea`;

	const borderCSS = border => [border, border?.top, border?.right, border?.bottom, border?.left].some(side => side?.width || side?.color) ? getBorderBoxCSS(border) : '';
	const shadowCSS = shadow => isValidCSS('box-shadow', Array.isArray(shadow) && shadow.length ? getMultiShadowCSS(shadow) : '');
	const bgCSS = bg => getBackgroundCSS(bg, true, true, false) || '';

	const imgRadius = getBoxCSS(imgStyle?.radius);
	const radius = imgRadius || imgBorder?.radius || '0px';

	const imgHover = imgStyle?.hover || {};
	const imgHoverCSS = `${isValidCSS('opacity', imgHover.opacity)}${borderCSS(imgHover.border)}${shadowCSS(imgHover.shadow)}`;
	const imgTime = '' !== (imgStyle?.transition ?? '') ? `${parseInt(imgStyle?.transition, 10) || 0}ms` : '';

	const layout =  ({ hexagon: '', justified: 'masonry' }[savedLayout] ?? savedLayout);

	const isSwiper = 'carousel' === layout || 'slider' === layout;

	const screens = [
		{ device: 'desktop', media: '', gap: gap?.desktop, cols: columns?.desktop, mosaicH: rowHeight?.desktop || '160px' },
		{ device: 'tablet', media: '@media only screen and (max-width: 1024px)', gap: gap?.tablet || gap?.desktop, cols: columns?.tablet ?? columns?.desktop, mosaicH: rowHeight?.tablet || rowHeight?.desktop || '160px' },
		{ device: 'mobile', media: '@media only screen and (max-width: 640px)', gap: gap?.mobile || gap?.tablet || gap?.desktop, cols: columns?.mobile ?? columns?.tablet ?? columns?.desktop, mosaicH: rowHeight?.mobile || rowHeight?.tablet || rowHeight?.desktop || '110px' }
	];

	return <style dangerouslySetInnerHTML={{
		__html: `
		${[capTitleTypo, capDescTypo, filterStyle?.typo, loadMoreStyle?.typo].map(typo => getTypoCSS('', typo)?.googleFontLink).filter(link => /^@import url\(https:\/\/fonts\.googleapis\.com\/css2\?family=[A-Za-z0-9+]+(:[a-z,]+@[0-9,]+)?&display=swap\);$/.test(link)).join('')}
		${getTypoCSS(`${imgCaptionSl} h4`, capTitleTypo)?.styles}
		${getTypoCSS(`${imgCaptionSl} p`, capDescTypo)?.styles}

		${imgLinkSl} .bBlockImageGalleryImg{
			padding: ${getSpaceCSS(imgPadding)};
			${getBorderCSS(imgBorder)}
			filter: ${sanitizeCSSValue('grayscale' === hoverEffect ? 'grayscale(1) ' : '')}drop-shadow(${sanitizeCSSValue(getShadowCSS(imgShadow, 'text'))})
		}
		${imgCaptionSl}{
			text-align: ${sanitizeCSSValue(capAlign)};
			color: ${sanitizeCSSValue(capColor)};
			margin: ${getSpaceCSS(imgPadding)};
			width: calc((100% - 10px) - (${sanitizeCSSValue(imgPadding?.horizontal || '0px')} * 2));
			height: calc((100% - 10px) - (${sanitizeCSSValue(imgPadding?.vertical || '0px')} * 2));
			border-radius: ${sanitizeCSSValue(radius)};
		}

		${'grayscale' === hoverEffect ? `${imgLinkSl}:hover .bBlockImageGalleryImg, ${imgLinkSl}:focus-within .bBlockImageGalleryImg{ filter: drop-shadow(${sanitizeCSSValue(getShadowCSS(imgShadow, 'text'))}); }` : ''}
		${'zoom' === hoverEffect ? `${imgLinkSl}{ clip-path: inset(5px round ${sanitizeCSSValue(radius)}); }` : ''}
		${(('overlay' === hoverEffect || 'bottom' === hoverEffect) && (!capColor || '#333' === capColor)) ? `${imgCaptionSl}{ color: #fff; }` : ''}

		${imgRadius ? `${imgLinkSl} .bBlockImageGalleryImg{ border-radius: ${sanitizeCSSValue(imgRadius)}; }` : ''}

		${imgHoverCSS ? `${imgLinkSl}:hover .bBlockImageGalleryImg, ${imgLinkSl}:focus-within .bBlockImageGalleryImg{ ${imgHoverCSS} }` : ''}
		${(imgHoverCSS || imgTime) ? `${imgLinkSl} .bBlockImageGalleryImg{ transition: ${sanitizeCSSValue(['opacity', 'border-color', 'box-shadow', 'transform', 'filter'].map(prop => `${prop} ${imgTime || ('transform' === prop || 'filter' === prop ? '.4s' : '.3s')} ease`).join(', '))}; }
			@media (prefers-reduced-motion: reduce){ ${imgLinkSl} .bBlockImageGalleryImg{ transition: none; } }` : ''}
		${bgCSS(overlayStyle?.bg) ? `${imgCaptionSl}::before{ ${bgCSS(overlayStyle?.bg)} }` : ''}

		${isValidCSS('gap', filterStyle?.gap) ? `${filterSl}{ ${isValidCSS('gap', filterStyle?.gap)} }` : ''}
		${Object.keys(filterStyle?.typo || {}).length ? getTypoCSS(filterBtnSl, filterStyle?.typo)?.styles : ''}
		${filterBtnSl}{
			${isValidCSS('color', filterStyle?.normal?.color)}
			${bgCSS(filterStyle?.normal?.bg)}
			${borderCSS(filterStyle?.normal?.border)}
			${isValidCSS('border-radius', getBoxCSS(filterStyle?.radius))}
		}
		${filterBtnSl}:hover, ${filterBtnSl}:focus-visible{
			${isValidCSS('color', filterStyle?.hover?.color)}
			${bgCSS(filterStyle?.hover?.bg)}
			${borderCSS(filterStyle?.hover?.border)}
		}
		${filterBtnSl}.bBlockImageGalleryActive{
			${isValidCSS('color', filterStyle?.active?.color)}
			${bgCSS(filterStyle?.active?.bg)}
			${borderCSS(filterStyle?.active?.border)}
		}

		${Object.keys(loadMoreStyle?.typo || {}).length ? getTypoCSS(moreBtnSl, loadMoreStyle?.typo)?.styles : ''}
		${moreBtnSl}{
			${isValidCSS('color', loadMoreStyle?.normal?.color)}
			${bgCSS(loadMoreStyle?.normal?.bg)}
			${borderCSS(loadMoreStyle?.normal?.border)}
			${isValidCSS('border-radius', getBoxCSS(loadMoreStyle?.radius))}
		}
		${moreBtnSl}:hover, ${moreBtnSl}:focus-visible{
			${isValidCSS('color', loadMoreStyle?.hover?.color)}
			${bgCSS(loadMoreStyle?.hover?.bg)}
			${borderCSS(loadMoreStyle?.hover?.border)}
		}

		${carouselStyle?.arrowSize ? `${areaSl} .bBlockImageGalleryArrow{ width: ${sanitizeCSSValue(parseInt(carouselStyle?.arrowSize, 10))}px; height: ${sanitizeCSSValue(parseInt(carouselStyle?.arrowSize, 10))}px; }` : ''}
		${areaSl} .bBlockImageGalleryArrow, ${areaSl} .bBlockImageGalleryPlayPause{
			${isValidCSS('color', carouselStyle?.arrowColor)}
			${isValidCSS('background-color', carouselStyle?.arrowBg)}
		}
		${areaSl} .bBlockImageGalleryArrow:hover:not(:disabled), ${areaSl} .bBlockImageGalleryPlayPause:hover{
			${isValidCSS('color', carouselStyle?.arrowHoverColor)}
			${isValidCSS('background-color', carouselStyle?.arrowHoverBg)}
		}
		${carouselStyle?.dotSize ? `#${id} .bBlockImageGalleryDot{ width: max(20px, ${sanitizeCSSValue(parseInt(carouselStyle?.dotSize, 10))}px); height: max(20px, ${sanitizeCSSValue(parseInt(carouselStyle?.dotSize, 10))}px); }
			#${id} .bBlockImageGalleryDot::before{ width: ${sanitizeCSSValue(parseInt(carouselStyle?.dotSize, 10))}px; height: ${sanitizeCSSValue(parseInt(carouselStyle?.dotSize, 10))}px; }` : ''}
		#${id} .bBlockImageGalleryDot::before{ ${isValidCSS('background-color', carouselStyle?.dotColor)} }
		#${id} .bBlockImageGalleryDot.bBlockImageGalleryActive::before{ ${isValidCSS('background-color', carouselStyle?.dotActiveColor)} }
		#${id} .bBlockImageGalleryThumb[aria-current='true']{ ${isValidCSS('border-color', carouselStyle?.thumbColor)} }

		.peekbox.bBlockImageGalleryLightbox-${id}{
			${isValidCSS('--peekbox-backdrop', lightboxStyle?.bg)}
			${isValidCSS('--peekbox-text', lightboxStyle?.color)}
			${isValidCSS('--peekbox-muted', lightboxStyle?.color)}
			${isValidCSS('--peekbox-arrow-bg', lightboxStyle?.btnBg)}
		}
		.peekbox.bBlockImageGalleryLightbox-${id} .peekbox-button:not(:hover){ ${isValidCSS('background-color', lightboxStyle?.btnBg)} }

		${screens.map(({ device, media, gap: screenGap, cols, mosaicH }) => {
			const css = `${screenGap ? `
				${wrapperSl}{ ${isSwiper ? 'row-gap' : 'gap'}: ${sanitizeCSSValue(screenGap)}; --bBlockImageGalleryGap: ${sanitizeCSSValue(screenGap)}; }
				${imgLinkSl}{
					padding: 0;
					${'zoom' === hoverEffect ? `clip-path: inset(0 round ${sanitizeCSSValue(radius)});` : ''}
					${'' === layout ? `flex-basis: calc((100% - ${sanitizeCSSValue(cols - 1)} * ${sanitizeCSSValue(screenGap)}) / ${sanitizeCSSValue(cols)});` : ''}
				}
				${imgCaptionSl}{
					top: 0;
					left: 0;
					width: calc(100% - (${sanitizeCSSValue(imgPadding?.horizontal || '0px')} * 2));
					height: calc(100% - (${sanitizeCSSValue(imgPadding?.vertical || '0px')} * 2));
				}` : ''}
				${('masonry' === layout || 'carousel' === layout || 'mosaic' === layout) ? `${wrapperSl}{ --bBlockImageGalleryCols: ${sanitizeCSSValue(cols)}; }` : ''}
				${'mosaic' === layout ? `${wrapperSl}{ --bBlockImageGalleryRowH: ${sanitizeCSSValue(mosaicH)}; } ${imgLinkSl}.bBlockImageGalleryTileWide{ grid-column: ${sanitizeCSSValue(2 < parseInt(cols, 10) ? 'span 2' : 'auto')}; }${1 === parseInt(cols, 10) ? ` ${imgLinkSl}{ grid-column: auto; grid-row: auto; }` : ''}${mosaic?.isDense ? ` ${wrapperSl}.bBlockImageGalleryDense > .bBlockImageGalleryImgLink{ grid-column: var(--bBlockImageGalleryTileCol-${sanitizeCSSValue(device)}); grid-row: var(--bBlockImageGalleryTileRow-${sanitizeCSSValue(device)}); }` : ''}` : ''}
				${filterStyle?.[device]?.align ? `${filterSl}{ justify-content: ${sanitizeCSSValue(filterStyle?.[device]?.align)}; }` : ''}${isValidCSS('gap', filterStyle?.[device]?.gap) ? `${filterSl}{ ${isValidCSS('gap', filterStyle?.[device]?.gap)} }` : ''}
				${getBoxCSS(filterStyle?.[device]?.padding) ? `${filterBtnSl}{ padding: ${sanitizeCSSValue(getBoxCSS(filterStyle?.[device]?.padding))}; }` : ''}${isValidCSS('border-radius', getBoxCSS(filterStyle?.normal?.radius?.[device])) ? `${filterBtnSl}{ ${isValidCSS('border-radius', getBoxCSS(filterStyle?.normal?.radius?.[device]))} }` : ''}${isValidCSS('border-radius', getBoxCSS(filterStyle?.hover?.radius?.[device])) ? `${filterBtnSl}:hover, ${filterBtnSl}:focus-visible{ ${isValidCSS('border-radius', getBoxCSS(filterStyle?.hover?.radius?.[device]))} }` : ''}${isValidCSS('border-radius', getBoxCSS(filterStyle?.active?.radius?.[device])) ? `${filterBtnSl}.bBlockImageGalleryActive{ ${isValidCSS('border-radius', getBoxCSS(filterStyle?.active?.radius?.[device]))} }` : ''}
				${loadMoreStyle?.[device]?.align ? `${moreSl}{ justify-content: ${sanitizeCSSValue(loadMoreStyle?.[device]?.align)}; }` : ''}
				${getBoxCSS(loadMoreStyle?.[device]?.padding) ? `${moreBtnSl}{ padding: ${sanitizeCSSValue(getBoxCSS(loadMoreStyle?.[device]?.padding))}; }` : ''}${isValidCSS('border-radius', getBoxCSS(loadMoreStyle?.normal?.radius?.[device])) ? `${moreBtnSl}{ ${isValidCSS('border-radius', getBoxCSS(loadMoreStyle?.normal?.radius?.[device]))} }` : ''}${isValidCSS('border-radius', getBoxCSS(loadMoreStyle?.hover?.radius?.[device])) ? `${moreBtnSl}:hover, ${moreBtnSl}:focus-visible{ ${isValidCSS('border-radius', getBoxCSS(loadMoreStyle?.hover?.radius?.[device]))} }` : ''}`.trim();

			return (css && media) ? `${media}{ ${css} }` : css;
		}).filter(Boolean).join('\n')}

		${generateCSS(id, advanced, isBackend, false)}
	`}} />;
};
export default Style;
