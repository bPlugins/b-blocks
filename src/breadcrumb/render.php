<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksBreadcrumb-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// bBlocks_breadcrumb_build_crumbs(): includes/BlockFunctions.php.
// A key missing from a block saved by an older version gets the block's default (block.json).
$show_home         = $attributes['options']['isHomeShow'] ?? true;
$home_label        = $attributes['home']['label'] ?? 'Home';

// The block's default texts, translated here so the page script needs no wp-i18n. The author's own texts stay as typed.
if ( 'Home' === $home_label ) {
	$home_label = __( 'Home', 'b-blocks' );
}
if ( 'Browse:' === ( $attributes['prefix']['text'] ?? '' ) ) {
	$attributes['prefix']['text'] = __( 'Browse:', 'b-blocks' );
}

$crumbs = bBlocks_breadcrumb_build_crumbs( $show_home, $home_label );
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>' data-crumbs='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $crumbs, 0, false ) ); ?>' ></div>

