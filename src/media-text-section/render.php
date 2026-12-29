<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// The HTML anchor, when one is set. WordPress 7 prints it as the id itself, so the id is given to it once, below.
$id = isset( $attributes['anchor'] ) && is_string( $attributes['anchor'] ) && '' !== $attributes['anchor'] ? $attributes['anchor'] : wp_unique_id( 'bBlocksMediaTextSection-' );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree', 'id' => $id ] ); ?>
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
>
  <div class="bBlocksMediaTextSectionInnerBlockContent">
     <?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- InnerBlocks pre-rendered content, escaped by core block pipeline. ?>
  </div>
</div>