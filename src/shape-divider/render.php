<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'shape-divider-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( ['class' => 'bBlocksFree align' . ( $attributes['align'] ?? '' )] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( wp_json_encode( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ); ?>'
>
	<div class='bBlocksShapeDividerSvg shapeSvg'></div>

	<div class='bBlocksShapeDividerContent shapeContent'>
		<?php echo wp_kses( $content, wp_parse_args( wp_kses_allowed_html( 'post' ), [ 'style' => [] ] ) ); ?>
	</div>
</div>