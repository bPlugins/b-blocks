<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksShapeDivider-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ); ?>'
>
	<div class='bBlocksShapeDividerSvg<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'shapeSvg' ) ); ?>'></div>

	<div class='bBlocksShapeDividerContent<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'shapeContent' ) ); ?>'>
		<?php echo wp_kses( $content, wp_parse_args( wp_kses_allowed_html( 'post' ), [ 'style' => [] ] ) ); ?>
	</div>
</div>