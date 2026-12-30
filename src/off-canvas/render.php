<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id        = wp_unique_id( 'bBlocksOffCanvas-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );

// The block's default text, translated here so the page script needs no wp-i18n. The author's own text stays as typed.
if ( 'Open Menu' === ( $attributes['trigger']['label'] ?? '' ) ) {
	$attributes['trigger']['label'] = __( 'Open Menu', 'b-blocks' );
}
// What screen readers say when the author typed no label ("Close" is the block's default).
$attributes['openLabel'] = __( 'Open drawer', 'b-blocks' );
if ( is_array( $attributes['options'] ?? null ) && in_array( $attributes['options']['closeLabel'] ?? '', [ '', 'Close' ], true ) ) {
	$attributes['options']['closeLabel'] = __( 'Close', 'b-blocks' );
}
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
>
	<div class='b-blocks-off-canvas-innerBlocks-contents'>
		<?php
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $content is rendered InnerBlocks output already escaped by core.
		echo $content;
		?>
	</div>
</div>
