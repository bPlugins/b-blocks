<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Attribute HTML is shown as HTML in the browser: unsafe markup out for authors without unfiltered_html.
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// The block's default text, translated here so the page script needs no wp-i18n. The author's own text stays as typed.
if ( 'Table of Contents' === ( $attributes['title']['text'] ?? '' ) ) {
	$attributes['title']['text'] = __( 'Table of Contents', 'b-blocks' );
}

$id = wp_unique_id( 'bBlocksTableOfContent-' );

?>

<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>