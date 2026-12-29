<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksSvgDraw-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );

// The upload is the SVG's code; an address there must be an SVG file of this site to go into the page.
if ( is_array( $attributes['icon'] ?? null ) ) {
	list( $attributes['icon']['upload'], $attributes['icon']['isOwn'] ) = BBlocks\Inc\Sanitize::svgFile( $attributes['icon']['upload'] ?? '' );
}
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>