<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksList-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );

// javascript: and other unsafe links never reach the page.
$attributes['items'] = isset( $attributes['items'] ) && is_array( $attributes['items'] ) ? $attributes['items'] : [];
foreach ( $attributes['items'] as $i => $item ) {
	if ( is_array( $item ) && isset( $item['link'] ) ) {
		$attributes['items'][ $i ]['link'] = is_string( $item['link'] ) ? esc_url_raw( $item['link'] ) : '';
	}
}
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'></div>