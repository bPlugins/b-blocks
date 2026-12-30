<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Audio Player block server-side render.
 *
 * @package bBlocks
 *
 * @var array $attributes Block attributes.
 */

$id = wp_unique_id( 'bBlocksAudioPlayer-' );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>
