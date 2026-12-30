<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix    = 'bBlocksComparisonTable';
// The HTML anchor, when one is set. WordPress 7 prints it as the id itself, so the id is given to it once, below.
$id        = isset( $attributes['anchor'] ) && is_string( $attributes['anchor'] ) && '' !== $attributes['anchor'] ? $attributes['anchor'] : wp_unique_id( "$prefix-" );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// The block's default texts, translated here so the page script needs no wp-i18n. The author's own texts stay as typed.
if ( 'Feature comparison across plans' === ( $attributes['content']['caption'] ?? '' ) ) {
	$attributes['content']['caption'] = __( 'Feature comparison across plans', 'b-blocks' );
}
if ( 'Most Popular' === ( $attributes['content']['featuredLabel'] ?? '' ) ) {
	$attributes['content']['featuredLabel'] = __( 'Most Popular', 'b-blocks' );
}
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree', 'id' => $id ] ); ?>
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>
