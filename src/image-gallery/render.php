<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksImageGallery-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );

?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(['class' => 'bBlocksFree']); ?>
	id='<?php echo esc_attr( $id ); ?>'
	<?php // The JSON_HEX_* flags (house rule): a typed &quot; in a caption would otherwise break JSON.parse() in view.js. ?>
	data-attributes='<?php echo esc_attr( wp_json_encode( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ); ?>'
></div>