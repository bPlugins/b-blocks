<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksInfographic';
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// view.js writes this id into its CSS rules as a selector: letters, digits, "-" and "_" only.
$block_id = is_string( $attributes['blockId'] ?? '' ) ? preg_replace( '/[^\w-]/', '', $attributes['blockId'] ?? '' ) : '';
$id       = '' === $block_id ? wp_unique_id( "$prefix-" ) : "$prefix-" . $block_id;
// The same block twice on a page (copied as code, or a synced pattern): the second one gets "-2" after its id.
$copy     = wp_unique_prefixed_id( "$id-" );
$id       = "$id-1" === $copy ? $id : $copy;
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes([ 'class' => 'bBlocksFree' ]); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>