<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksColumn';
$id = wp_unique_id( "$prefix-" );

use BBlocks\Inc\Utils as Utils;

?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?> 
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
	data-columns='<?php echo esc_attr( $block->context['b-blocks/rowColumns'] ?? '' ); ?>'
	data-column-gap='<?php echo esc_attr( $block->context['b-blocks/rowColumnGap'] ?? '' ); ?>'
>

	<div class='<?php echo esc_attr( $prefix ); ?>'>
		<?php echo wp_kses( $content, Utils::allowedInnerHTML() ); ?>
	</div>
</div>