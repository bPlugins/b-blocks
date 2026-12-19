<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Attribute HTML is shown as HTML in the browser: unsafe markup out for authors without unfiltered_html.
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// A Step Break field (replaced by the Multi Step block) prints nothing.
if ( 'step' === ( $attributes['inputField']['type'] ?? '' ) ) {
	return;
}
// Saved with bBlocks Pro: Pro field types are not output and Pro options are dropped (the form's server
// checks ignore them too). Fields without them render exactly as before.
if ( in_array( $attributes['inputField']['type'] ?? '', [ 'file', 'rating', 'color' ], true ) ) {
	return;
}
if ( ! empty( $attributes['conditions'] ) ) {
	$attributes['conditions'] = [];
}
if ( ! empty( $attributes['typeOptions']['text']['mask'] ) ) {
	$attributes['typeOptions']['text']['mask'] = '';
}
$id = wp_unique_id( 'bBlocksInputField-' );
// JSON_HEX_*: a typed "&quot;" (label, placeholder...) would otherwise break the JSON (see form-builder render.php).
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( wp_json_encode( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS ) ); ?>'></div>