<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksImageGallery-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );

// The texts visitors see or hear. Translated here, so the page script needs no wp-i18n.
$attributes['bBlocksTexts'] = [
	'all'      => __( 'All', 'b-blocks' ),
	'filter'   => __( 'Filter images', 'b-blocks' ),
	/* translators: 1: number of images shown, 2: number of images in the chosen category */
	'shown'    => __( 'Images shown: %1$d of %2$d', 'b-blocks' ),
	'loadMore' => __( 'Load more', 'b-blocks' ),
	'preview'  => __( 'Preview', 'b-blocks' ),
	'prev'     => __( 'Previous image', 'b-blocks' ),
	'next'     => __( 'Next image', 'b-blocks' ),
	/* translators: %d: number of the image (or of the carousel position) */
	'goTo'     => __( 'Go to image %d', 'b-blocks' ),
	'play'     => __( 'Play autoplay', 'b-blocks' ),
	'pause'    => __( 'Pause autoplay', 'b-blocks' ),
	'gallery'  => __( 'Image gallery', 'b-blocks' ),
	/* translators: what screen readers call the carousel region (as in "Image gallery, carousel") */
	'carousel' => __( 'carousel', 'b-blocks' ),
	// The lightbox, by its own names (option "labels" in assets/js/peekbox.umd.js).
	'lightbox' => [
		'dialog'         => __( 'Gallery', 'b-blocks' ),
		'hint'           => __( 'Use the arrow keys to move between items. Press Escape to close.', 'b-blocks' ),
		/* translators: {current} and {total} are replaced by numbers: keep them as they are */
		'position'       => __( 'Item {current} of {total}', 'b-blocks' ),
		'close'          => __( 'Close', 'b-blocks' ),
		'prev'           => __( 'Previous', 'b-blocks' ),
		'next'           => __( 'Next', 'b-blocks' ),
		'zoom'           => __( 'Zoom', 'b-blocks' ),
		'play'           => __( 'Play slideshow', 'b-blocks' ),
		'pause'          => __( 'Pause slideshow', 'b-blocks' ),
		'fullscreen'     => __( 'Full screen', 'b-blocks' ),
		'exitFullscreen' => __( 'Exit full screen', 'b-blocks' ),
		'download'       => __( 'Download', 'b-blocks' ),
		'thumbnails'     => __( 'Thumbnails', 'b-blocks' ),
		/* translators: {n} is replaced by a number: keep it as it is */
		'goTo'           => __( 'Show item {n}', 'b-blocks' ),
		'loading'        => __( 'Loading', 'b-blocks' ),
		'imageError'     => __( 'This image could not be loaded.', 'b-blocks' ),
		'contentError'   => __( 'This item could not be shown.', 'b-blocks' ),
	],
];

?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(['class' => 'bBlocksFree']); ?>
	id='<?php echo esc_attr( $id ); ?>'
	<?php // The JSON_HEX_* flags (house rule): a typed &quot; in a caption would otherwise break JSON.parse() in view.js. ?>
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ); ?>'
></div>