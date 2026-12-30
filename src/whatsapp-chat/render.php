<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksWhatsappChat-' );

// The block's default text, translated here so the page script needs no wp-i18n. The author's own text stays as typed.
if ( 'Chat on WhatsApp' === ( $attributes['buttonText'] ?? '' ) ) {
	$attributes['buttonText'] = __( 'Chat on WhatsApp', 'b-blocks' );
}
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>
