<?php
use BBlocks\Inc\Blocks\WooAddToCart;
use BBlocks\Inc\Sanitize;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( WooAddToCart::class ) || ! function_exists( 'wc_get_product' ) ) {
	return;
}

$id         = wp_unique_id( 'bBlocksWooAddToCart-' );
$attributes = WooAddToCart::frontendAttributes( $attributes, isset( $block ) ? $block : null );

if ( ! $attributes ) {
	return;
}

// WooCommerce's own add-to-cart form (variable / grouped / external), printed
// by its template rather than written by the author. Sanitize::attributes()
// strips its <form>, <select> and <input>, so it is kept as WooCommerce made it.
$productHtml = $attributes['product']['html'] ?? '';
$attributes  = Sanitize::attributes( $attributes );
$attributes['product']['html'] = $productHtml;

$json = BBlocks\Inc\Sanitize::json( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT, false );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped. ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( $json ); ?>'
>
	<?php
	// Without JavaScript the block cannot render; the product page still sells
	// it. view.js replaces this with the block.
	$productUrl = $attributes['product']['url'] ?? '';
	if ( $productUrl ) :
		?>
		<noscript><a href='<?php echo esc_url( $productUrl ); ?>'><?php echo esc_html__( 'View product', 'b-blocks' ); ?></a></noscript>
	<?php endif; ?>
</div>
