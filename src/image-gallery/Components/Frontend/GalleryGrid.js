import { mosaicPatterns } from '../../utils/data';
import GalleryItem from './GalleryItem';

const GalleryGrid = ({ wrapperRef, columns, layout, hoverEffect, mosaic, isSwiper, wrapperHeight, shown, ...item }) => {

	const { pattern = '', isDense = false } = mosaic || {};
	const tiles = mosaicPatterns[pattern] || mosaicPatterns[''];

	const tileSpans = ('mosaic' === layout && isDense) ? shown.map(() => ({})) : [];
	if ('mosaic' === layout && isDense) {
		[['desktop', columns?.desktop], ['tablet', columns?.tablet ?? columns?.desktop], ['mobile', columns?.mobile ?? columns?.tablet ?? columns?.desktop]].forEach(([device, cols]) => {
			const n = Math.max(1, parseInt(cols, 10) || 1);
			const grid = []; // grid[row][column]: the place of the tile in that cell
			const isFree = (row, col, w, h) => col + w <= n && Array.from({ length: h * w }, (_, i) => grid[row + Math.floor(i / w)]?.[col + (i % w)]).every(place => undefined === place);
			const fill = (place, row, col, w, h) => { for (let y = row; y < row + h; y++) { grid[y] = grid[y] || []; for (let x = col; x < col + w; x++) { grid[y][x] = place; } } };
			const boxes = shown.map((_, place) => {
				const tile = tiles[place % tiles.length];
				const w = (1 < n && ('large' === tile || (2 < n && 'wide' === tile))) ? 2 : 1;
				const h = (1 < n && ('tall' === tile || 'large' === tile)) ? 2 : 1;
				let cell = 0;
				while (!isFree(Math.floor(cell / n), cell % n, 1, 1)) { cell++; }
				const row = Math.floor(cell / n), col = cell % n;
				const [fitW, fitH] = [[w, h], [w, 1], [1, h], [1, 1]].find(([tryW, tryH]) => isFree(row, col, tryW, tryH));
				fill(place, row, col, fitW, fitH);
				return { row, col, w: fitW, h: fitH };
			});
			for (let isGrown = true; isGrown;) {
				isGrown = false;
				for (let row = 0; row < grid.length; row++) {
					for (let col = 0; col < n; col++) {
						if (undefined !== grid[row][col]) { continue; }
						const left = grid[row][col - 1], up = grid[row - 1]?.[col];
						if (undefined !== left && boxes[left].col + boxes[left].w === col && isFree(boxes[left].row, col, 1, boxes[left].h)) {
							fill(left, boxes[left].row, col, 1, boxes[left].h);
							boxes[left].w++;
							isGrown = true;
						} else if (undefined !== up && boxes[up].row + boxes[up].h === row && isFree(row, boxes[up].col, boxes[up].w, 1)) {
							fill(up, row, boxes[up].col, boxes[up].w, 1);
							boxes[up].h++;
							isGrown = true;
						}
					}
				}
			}
			boxes.forEach(({ w, h }, place) => {
				tileSpans[place][`--bBlockImageGalleryTileCol-${device}`] = `span ${w}`;
				tileSpans[place][`--bBlockImageGalleryTileRow-${device}`] = `span ${h}`;
			});
		});
	}
	const layoutClass = { masonry: ' bBlockImageGalleryMasonry', mosaic: ` bBlockImageGalleryMosaic${isDense ? ' bBlockImageGalleryDense' : ''}` }[layout] || '';
	const hoverClass = { overlay: ' bBlockImageGalleryHoverOverlay', zoom: ' bBlockImageGalleryHoverZoom', grayscale: ' bBlockImageGalleryHoverGrayscale', none: ' bBlockImageGalleryHoverNone', bottom: ' bBlockImageGalleryHoverBottom' }[hoverEffect] || '';

	return <div ref={wrapperRef} className={`bBlockImageGalleryWrapper bBlockImageGalleryColumns-${columns.desktop} bBlockImageGalleryColumnsTablet-${columns.tablet} bBlockImageGalleryColumnsMobile-${columns.mobile}${layoutClass}${hoverClass}${isSwiper ? ' swiper-wrapper' : ''}`} style={undefined !== wrapperHeight ? { height: wrapperHeight } : undefined}>
		{shown.map(({ image, index }, place) => <GalleryItem key={index} image={image} index={index} place={place} layout={layout} tiles={tiles} tileSpan={tileSpans[place]} isSwiper={isSwiper} {...item} />)}
	</div>;
};
export default GalleryGrid;
