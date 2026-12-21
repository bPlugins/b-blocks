<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id        = wp_unique_id( 'bBlocksOffCanvas-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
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
