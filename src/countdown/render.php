<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Attribute HTML is shown as HTML in the browser: unsafe markup out for authors without unfiltered_html.
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// The block's default texts, translated here so the page script needs no wp-i18n. The author's own texts stay as typed.
foreach ( [
	'daysLabel'    => [ 'Days', __( 'Days', 'b-blocks' ) ],
	'hoursLabel'   => [ 'Hours', __( 'Hours', 'b-blocks' ) ],
	'minutesLabel' => [ 'Minutes', __( 'Minutes', 'b-blocks' ) ],
	'secondsLabel' => [ 'Seconds', __( 'Seconds', 'b-blocks' ) ],
] as $key => $label ) {
	if ( $label[0] === ( $attributes[ $key ] ?? '' ) ) {
		$attributes[ $key ] = $label[1];
	}
}
$id = wp_unique_id( 'bBlocksCountdown-' );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'bBlocksFree' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
></div>