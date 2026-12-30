<?php
use BBlocks\Inc\Blocks\WooProductPrice;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( WooProductPrice::class ) || ! function_exists( 'wc_get_product' ) ) {
	return;
}

$product = WooProductPrice::resolveProduct( isset( $block ) ? $block : null );
if ( ! $product ) {
	return;
}

// The settings, checked, with the product's price; none when it has no price.
$attributes = WooProductPrice::frontendAttributes( $attributes, $product );
if ( ! $attributes ) {
	return;
}

$id = wp_unique_id( 'bBlocksWooProductPrice-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>
