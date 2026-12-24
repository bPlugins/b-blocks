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
$siteUrl = $url ? $url : home_url( '/' );

// goQR takes hex colours only: anything else (a saved url(), a CSS function) is not sent, the default is.
$qrHex   = static function ( $value, $fallback ) {
	return is_string( $value ) && preg_match( '/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i', $value ) ? ltrim( $value, '#' ) : $fallback;
};
// Each value is encoded, so a link with its own ?a=1&b=2 reaches the QR code whole.
$qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=' . absint( $dimension ) . 'x' . absint( $dimension ) . '&color=' . rawurlencode( $qrHex( $color, '000' ) ) . '&bgcolor=' . rawurlencode( $qrHex( $bgColor, 'fff' ) ) . '&ecc=L&qzone=1&data=' . rawurlencode( $siteUrl );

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
		<img src='<?php echo esc_url( $qrUrl ); ?>' alt='<?php echo esc_url( $url ); ?>' />
	</div>
</div>