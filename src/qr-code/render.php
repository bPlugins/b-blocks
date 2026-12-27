<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksQRCode';
$id = wp_unique_id( "$prefix-" );

$qrAlign   = $attributes['qrAlign'] ?? '';
$url       = $attributes['url'] ?? '';
$dimension = $attributes['dimension'] ?? '';
$color     = $attributes['color'] ?? '';
$bgColor   = $attributes['bgColor'] ?? '';

// Only a known alignment reaches the CSS. Anything else (such as a saved "red;}body{display:none}") is left out,
// as the browser already ignored an invalid value.
$qrStyles = "#$id .$prefix{ " . ( in_array( $qrAlign, [ 'left', 'center', 'right', 'justify', 'start', 'end' ], true ) ? "text-align: $qrAlign; " : '' ) . "}";
// The code is drawn in the visitor's browser (view.js): nothing is sent to another server.
$siteUrl = is_string( $url ) && '' !== $url ? $url : home_url( '/' );
$size    = is_numeric( $dimension ) && $dimension > 0 ? min( 1000, absint( $dimension ) ) : 180;

// The CSS goes to the page through WordPress (wp_add_inline_style), after the block's own stylesheet.
wp_register_style( 'b-blocks-qr-code-inline', false, wp_style_is( 'b-blocks-qr-code-style', 'registered' ) ? [ 'b-blocks-qr-code-style' ] : [], B_BLOCKS_VERSION );
wp_enqueue_style( 'b-blocks-qr-code-inline' );
wp_add_inline_style( 'b-blocks-qr-code-inline', wp_strip_all_tags( $qrStyles ) );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
>
	<div class='<?php echo esc_attr( $prefix ); ?>'>
		<img
			alt='<?php echo esc_attr( $siteUrl ); ?>'
			width='<?php echo esc_attr( $size ); ?>'
			height='<?php echo esc_attr( $size ); ?>'
			data-url='<?php echo esc_attr( $siteUrl ); ?>'
			data-color='<?php echo esc_attr( is_string( $color ) ? $color : '' ); ?>'
			data-bg-color='<?php echo esc_attr( is_string( $bgColor ) ? $bgColor : '' ); ?>'
		/>
	</div>
</div>