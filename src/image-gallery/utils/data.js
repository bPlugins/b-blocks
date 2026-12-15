export const prefix = 'bBlocksImageGallery';

// Mosaic: tile sizes, repeated in the order of the shown images ('' = one cell). '' = the owner's reference (tall, wide,
// normal, tall, wide, tall, normal, wide); featured = a large tile and five small ones; rows = wide tiles on alternate
// sides. Each fills whole rows at 3 columns.
export const mosaicPatterns = {
	'': ['tall', 'wide', '', 'tall', 'wide', 'tall', '', 'wide'],
	featured: ['large', '', '', '', '', ''],
	rows: ['wide', '', '', 'wide']
};
