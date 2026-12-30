<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * HTML block server-side render.
 *
 * `htmlCode` is markup only: scripts, event attributes and javascript: links are
 * taken out here for every author, administrators included. CSS, form fields and
 * iframes stay only when the POST AUTHOR may publish unfiltered HTML.
 *
 * @package bBlocks
 *
 * @var array $attributes Block attributes.
 */

$id = wp_unique_id( 'bBlocksHtml-' );

$attributes['htmlCode'] = BBlocks\Inc\Sanitize::userHtml( $attributes['htmlCode'] ?? '' );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ); ?>'
></div>
