<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksServices';
$id = wp_unique_id( "$prefix-" );

// The attributes read here, each by its name.
$layout = is_string( $attributes['layout'] ?? null ) ? $attributes['layout'] : 'default';
$columns = $attributes['columns'] ?? null;
$colD = absint( $columns['desktop'] ?? 3 );
$colT = absint( $columns['tablet'] ?? 2 );
$colM = absint( $columns['mobile'] ?? 1 );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
>
	<div class='<?php echo esc_attr( $prefix ); ?>Style'></div>

	<div class='<?php echo esc_attr( "$prefix $prefix-$layout bBlocksColumns-$colD bBlocksColumnsTablet-$colT bBlocksColumnsMobile-$colM" . BBlocks\Inc\RegisterBlocks::oldClass( "$layout columns-$colD columns-tablet-$colT columns-mobile-$colM" ) ); ?>'>
		<?php echo wp_kses_post( $content ); ?>
	</div>
</div>