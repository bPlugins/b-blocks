<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksCarousel-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// What screen readers say about the slider. Translated here, so the page script needs no wp-i18n.
$attributes['a11y'] = [
	'prevSlideMessage'        => __( 'Previous slide', 'b-blocks' ),
	'nextSlideMessage'        => __( 'Next slide', 'b-blocks' ),
	'firstSlideMessage'       => __( 'This is the first slide', 'b-blocks' ),
	'lastSlideMessage'        => __( 'This is the last slide', 'b-blocks' ),
	/* translators: {{index}} is replaced by the number of the slide: keep it as it is */
	'paginationBulletMessage' => __( 'Go to slide {{index}}', 'b-blocks' ),
];
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'>

  <div class="b-blocks-carousel-slides<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'crb-carousel-slides' ) ); ?>">
     <?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- InnerBlocks pre-rendered content, escaped by core block pipeline. ?>
  </div>
</div>