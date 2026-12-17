<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksTableHead-' );
$styles = $attributes['styles'] ?? [];
$normal = $styles['normal'] ?? [];
$hover = $styles['hover'] ?? [];
$transition = $hover['transition'] ?? '';

// b_blocks_table_cell_isValidCSS() and b_blocks_table_cell_getBackgroundCSS(): includes/BlockFunctions.php.

// The CSS goes to the page through WordPress (wp_add_inline_style), after the block's own stylesheet.
wp_register_style( 'b-blocks-table-head-inline', false, wp_style_is( 'b-blocks-table-head-style', 'registered' ) ? [ 'b-blocks-table-head-style' ] : [], B_BLOCKS_VERSION );
wp_enqueue_style( 'b-blocks-table-head-inline' );
wp_add_inline_style( 'b-blocks-table-head-inline', wp_strip_all_tags( "#$id{" . b_blocks_table_cell_getBackgroundCSS( $normal['bg'] ?? '' ) . ( is_numeric( $transition ) && $transition > 0 ? 'transition: background ' . (float) $transition . 's ease-in-out;' : '' ) . "}#$id:hover{" . b_blocks_table_cell_getBackgroundCSS( $hover['bg'] ?? '' ) . '}' ) );
?>

<thead <?php echo wp_kses_post(get_block_wrapper_attributes()); ?> id='<?php echo esc_attr( $id ); ?>'>
  <?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- InnerBlocks pre-rendered content, escaped by core block pipeline. ?>
</thead>
