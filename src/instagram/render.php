<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'b-blocks-instagram';
$id = wp_unique_id( 'bBlocksInstagram-' );


?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes([ 'class' => 'bBlocksFree' ]); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>
