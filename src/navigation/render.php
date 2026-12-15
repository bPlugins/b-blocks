<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksNavigation';
$id = wp_unique_id( "$prefix-" );

// The attributes read here, each by its name.
$layout = $attributes['layout'] ?? null;
$hamburger = $attributes['hamburger'] ?? null;

$orientation = $layout['orientation'];
$isWrapMultipleLine = $layout['isWrapMultipleLine'];
$displayMenu = $hamburger['displayMenu'];

$align = ($orientation === 'is-vertical') ? 'vertical-align-' . $layout['verticalAlignment'] : 'horizontal-align-' . $layout['alignment'];

$className = "$prefix $orientation $displayMenu ". ( $isWrapMultipleLine ? '' : 'no-wrap' ) ." $align";
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( wp_json_encode( $attributes ) ); ?>'
>
	<div class='<?php echo esc_attr( $className ) ?>'>
		<?php echo wp_kses( $content, BBlocks\Inc\Utils::allowedInnerHTML() ); ?>
	</div>
</div>


