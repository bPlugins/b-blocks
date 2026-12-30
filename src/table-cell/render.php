<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksTableCell-' );
$tagName = in_array( $attributes['tagName'] ?? 'td', [ 'td', 'th' ], true ) ? $attributes['tagName'] : 'td';
$colSpan = $attributes['settings']['colSpan'] ?? 1;
$rowSpan = $attributes['settings']['rowSpan'] ?? 1;
$styles = $attributes['styles'] ?? [];
$normal = $styles['normal'] ?? [];
$hover = $styles['hover'] ?? [];
$transition = $hover['transition'] ?? '';

// b_blocks_table_cell_isValidCSS() and b_blocks_table_cell_getBackgroundCSS(): includes/BlockFunctions.php.

// Alignment per device: a rule is printed only for a value the control offers.
$align_css = [];
foreach ( [ 'desktop', 'tablet', 'mobile' ] as $device ) {
	$alignment = $styles['alignment'][ $device ] ?? '';
	$align_css[ $device ] = in_array( $alignment, [ 'left', 'center', 'right', 'justify' ], true ) ? "text-align:$alignment;" : '';
}

// The CSS goes to the page through WordPress (wp_add_inline_style), after the block's own stylesheet.
wp_register_style( 'b-blocks-table-cell-inline', false, wp_style_is( 'b-blocks-table-cell-style', 'registered' ) ? [ 'b-blocks-table-cell-style' ] : [], B_BLOCKS_VERSION );
wp_enqueue_style( 'b-blocks-table-cell-inline' );
wp_add_inline_style( 'b-blocks-table-cell-inline', wp_strip_all_tags( "#$id{display:table-cell;" . $align_css['desktop'] . b_blocks_table_cell_getBackgroundCSS( $normal['bg'] ?? '' ) . ( is_numeric( $transition ) && $transition > 0 ? 'transition: background ' . (float) $transition . 's ease-in-out;' : '' ) . "}#$id:hover{" . b_blocks_table_cell_getBackgroundCSS( $hover['bg'] ?? '' ) . '}' . ( $align_css['tablet'] ? "@media only screen and (max-width:1024px){#$id{" . $align_css['tablet'] . '}}' : '' ) . ( $align_css['mobile'] ? "@media only screen and (max-width:640px){#$id{" . $align_css['mobile'] . '}}' : '' ) ) );
?>

<<?php echo tag_escape( $tagName ); ?> <?php echo wp_kses_post(get_block_wrapper_attributes()); ?> id='<?php echo esc_attr( $id ); ?>' colspan='<?php echo esc_attr( is_numeric( $colSpan ) ? absint( $colSpan ) : 1 ); ?>' rowspan='<?php echo esc_attr( is_numeric( $rowSpan ) ? absint( $rowSpan ) : 1 ); ?>'>
  <?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- InnerBlocks pre-rendered content, escaped by core block pipeline. ?>
</<?php echo tag_escape( $tagName ); ?>>
