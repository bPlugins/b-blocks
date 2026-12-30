<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksScrollToTop-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// The block's default text, translated here so the page script needs no wp-i18n. The author's own text stays as typed.
if ( 'Top' === ( $attributes['icon']['text'] ?? '' ) ) {
	$attributes['icon']['text'] = __( 'Top', 'b-blocks' );
}
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'></div>