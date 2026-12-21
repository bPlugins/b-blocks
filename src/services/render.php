<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksServices';
$id = wp_unique_id( "$prefix-" );

// The attributes read here, each by its name.
$layout = $attributes['layout'] ?? null;
$columns = $attributes['columns'] ?? null;
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
>
	<div class='<?php echo esc_attr( $prefix ); ?>Style'></div>

	<div class='<?php echo esc_attr( $prefix ); ?> <?php echo esc_attr( $layout ); ?> columns-<?php echo esc_attr( $columns['desktop'] ?? 3 ); ?> columns-tablet-<?php echo esc_attr( $columns['tablet'] ?? 2 ); ?> columns-mobile-<?php echo esc_attr( $columns['mobile'] ?? 1 ); ?>'>
		<?php echo wp_kses_post( $content ); ?>
	</div>
</div>