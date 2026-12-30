<?php
use BBlocks\Inc\Blocks\WooProductDetails;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( WooProductDetails::class ) || ! function_exists( 'wc_get_product' ) ) {
	return;
}

$product = WooProductDetails::resolveProduct( isset( $block ) ? $block : null );
if ( ! $product ) {
	return;
}

$view = WooProductDetails::render( $attributes, $product );
if ( ! $view ) {
	return;
}

$id = wp_unique_id( 'bBlocksWooProductDetails-' );
// WooCommerce makes the tabs' HTML itself (escaped by its own templates): cleaning it like a text would take out the review
// form and embedded videos. Only the block's settings are cleaned.
$tabs = $view['product']['tabs'];
$attributes = BBlocks\Inc\Sanitize::attributes( $view );
foreach ( $tabs as $i => $tab ) {
	$attributes['product']['tabs'][ $i ]['html'] = $tab['html'];
}
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php // `woocommerce`: its stylesheets scope the reviews, stars and attributes table to it (the body has it only on product pages). ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'woocommerce' ] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?>
	id='<?php echo esc_attr( $id ); ?>'
	<?php // HEX flags: the tabs' HTML keeps its entities (&quot;…) as JSON escapes, so reading the attribute can't decode them into the JSON. ?>
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT, false ) ); ?>'
></div>