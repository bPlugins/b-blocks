<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// A file on another server plays only in content of people who may post unfiltered HTML.
if ( ! BBlocks\Inc\Sanitize::authorCanUnfilteredHtml() ) {
	$attributes['file'] = BBlocks\Inc\Sanitize::lottieFile( $attributes['file'] ?? '' );
	if ( '' === $attributes['file'] ) {
		return;
	}
}

$id = wp_unique_id( 'bBlocksLottiePlayer-' );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>