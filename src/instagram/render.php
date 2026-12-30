<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'b-blocks-instagram';
$id = wp_unique_id( 'bBlocksInstagram-' );

// The block's default texts, translated here so the page script needs no wp-i18n. The author's own texts stay as typed.
if ( 'Follow On Instagram' === ( $attributes['elements']['followLabel'] ?? '' ) ) {
	$attributes['elements']['followLabel'] = __( 'Follow On Instagram', 'b-blocks' );
}
if ( 'Load More' === ( $attributes['elements']['loadMoreLabel'] ?? '' ) ) {
	$attributes['elements']['loadMoreLabel'] = __( 'Load More', 'b-blocks' );
}
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes([ 'class' => 'bBlocksFree' ]); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>
