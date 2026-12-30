<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksMailto-' );
$attributes['receiverMail'] = sanitize_email( $attributes['receiverMail'] ?? '' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// The block's default text, translated here so the page script needs no wp-i18n. The author's own text stays as typed.
if ( 'Send E-mail' === ( $attributes['btn'] ?? '' ) ) {
	$attributes['btn'] = __( 'Send E-mail', 'b-blocks' );
}
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( ['class' => 'bBlocksFree'] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ); ?>'
></div>