<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksInfographic';
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// view.js writes this id into its CSS rules as a selector: letters, digits, "-" and "_" only.
$block_id = is_string( $attributes['blockId'] ?? '' ) ? preg_replace( '/[^\w-]/', '', $attributes['blockId'] ?? '' ) : '';
$id       = '' === $block_id ? wp_unique_id( "$prefix-" ) : "$prefix-" . $block_id;
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes([ 'class' => 'bBlocksFree' ]); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>