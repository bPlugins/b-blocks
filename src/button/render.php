<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Attribute HTML is shown as HTML in the browser: unsafe markup out for authors without unfiltered_html.
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );

$id = wp_unique_id( 'bBlocksButton-' );

// The free button is a plain link: the saved password and popup content are not needed on the page.
unset( $attributes['securityPassword'], $attributes['popup'] );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>