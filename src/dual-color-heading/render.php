<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksDualColorHeading-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );

// Uploaded icons: the page script loads only an SVG file of this site into the page (Sanitize::svgFile()).
if ( is_array( $attributes['separator']['icon'] ?? null ) ) {
	list( $attributes['separator']['icon']['upload'], $attributes['separator']['icon']['isOwn'] ) = BBlocks\Inc\Sanitize::svgFile( $attributes['separator']['icon']['upload'] ?? '' );
}
if ( is_array( $attributes['icon']['icon']['upload'] ?? null ) ) {
	list( $attributes['icon']['icon']['upload']['url'], $attributes['icon']['icon']['upload']['isOwn'] ) = BBlocks\Inc\Sanitize::svgFile( $attributes['icon']['icon']['upload']['url'] ?? '', $attributes['icon']['icon']['upload']['id'] ?? 0 );
}
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>