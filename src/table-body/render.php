<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Attribute HTML is shown as HTML in the browser: unsafe markup out for authors without unfiltered_html.
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
$id = wp_unique_id( 'bBlocksTableBody-' );

$normalBg = $attributes['styles']['normal']['bg'] ?? [];
$hoverBg = $attributes['styles']['hover']['bg'] ?? [];
$transition = $attributes['styles']['hover']['transition'] ?? '';
// The Table block has a transition for its Body too: a value changed here (0.2 is the default) wins, so the id is doubled.
$transition_sl = is_numeric( $transition ) && 0.2 !== (float) $transition ? "#$id#$id" : "#$id";
// b_blocks_table_cell_isValidCSS() and b_blocks_table_cell_getBackgroundCSS(): includes/BlockFunctions.php.

// The CSS goes to the page through WordPress (wp_add_inline_style), after the block's own stylesheet.
wp_register_style( 'b-blocks-table-body-inline', false, wp_style_is( 'b-blocks-table-body-style', 'registered' ) ? [ 'b-blocks-table-body-style' ] : [], B_BLOCKS_VERSION );
wp_enqueue_style( 'b-blocks-table-body-inline' );
wp_add_inline_style( 'b-blocks-table-body-inline', wp_strip_all_tags( "#$id{" . b_blocks_table_cell_getBackgroundCSS( $normalBg ) . '}' . ( is_numeric( $transition ) && $transition >= 0 ? "{$transition_sl}{transition: background " . (float) $transition . 's ease-in-out;}' : '' ) . "#$id:hover{" . b_blocks_table_cell_getBackgroundCSS( $hoverBg ) . '}' ) );
?>

<tbody <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'>
	<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- InnerBlocks pre-rendered content, escaped by core block pipeline. ?>
</tbody>