<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksSkillBar-' );
// A skill's title is printed as text, never as HTML: "HTML <table>" stays as it was typed.
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes, [ 'title' ] );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>
