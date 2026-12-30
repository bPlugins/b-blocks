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
// The block's default texts, translated here so the page script needs no wp-i18n. The author's own texts stay as typed.
foreach ( (array) ( $attributes['validation']['errorMessage'] ?? [] ) as $type => $message ) {
	if ( 'This field is required.' === ( $message['missing'] ?? '' ) ) {
		$attributes['validation']['errorMessage'][ $type ]['missing'] = __( 'This field is required.', 'b-blocks' );
	}
}
foreach ( [
	'veryWeak' => [ 'Very Weak', __( 'Very Weak', 'b-blocks' ) ],
	'weak'     => [ 'Weak Password', __( 'Weak Password', 'b-blocks' ) ],
	'medium'   => [ 'Medium Password', __( 'Medium Password', 'b-blocks' ) ],
	'strong'   => [ 'Strong Password', __( 'Strong Password', 'b-blocks' ) ],
] as $key => $label ) {
	if ( $label[0] === ( $attributes['password']['strengthText'][ $key ] ?? '' ) ) {
		$attributes['password']['strengthText'][ $key ] = $label[1];
	}
}
// A login form takes any password: WordPress checks it, and one set long ago may not follow the rules for new passwords.
if ( 'login' === ( $block->context['b-blocks/form']['formType'] ?? '' ) && is_array( $attributes['password']['options'] ?? null ) ) {
	$attributes['password']['options']['isWeek'] = true;
}
$id = wp_unique_id( 'bBlocksInputField-' );
// JSON_HEX_*: a typed "&quot;" (label, placeholder...) would otherwise break the JSON (see form-builder render.php).
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS ) ); ?>'></div>