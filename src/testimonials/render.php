<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Attribute HTML is shown as HTML in the browser: unsafe markup out for authors without unfiltered_html.
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// The block's default texts, translated here so the page script needs no wp-i18n. The author's own texts stay as typed.
if ( 'Expand' === ( $attributes['elements']['expandText'] ?? '' ) ) {
	$attributes['elements']['expandText'] = __( 'Expand', 'b-blocks' );
}
if ( 'Less' === ( $attributes['elements']['collapseText'] ?? '' ) ) {
	$attributes['elements']['collapseText'] = __( 'Less', 'b-blocks' );
}
// What screen readers say about the slider. Translated here, so the page script needs no wp-i18n.
$attributes['a11y'] = [
	'prevSlideMessage'        => __( 'Previous slide', 'b-blocks' ),
	'nextSlideMessage'        => __( 'Next slide', 'b-blocks' ),
	'firstSlideMessage'       => __( 'This is the first slide', 'b-blocks' ),
	'lastSlideMessage'        => __( 'This is the last slide', 'b-blocks' ),
	/* translators: {{index}} is replaced by the number of the slide: keep it as it is */
	'paginationBulletMessage' => __( 'Go to slide {{index}}', 'b-blocks' ),
];
$id = wp_unique_id( 'bBlocksTestimonials-' );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>