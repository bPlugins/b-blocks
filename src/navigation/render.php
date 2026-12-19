<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksNavigation';
$id = wp_unique_id( "$prefix-" );

// The attributes read here, each by its name.
$layout = $attributes['layout'] ?? null;
$hamburger = $attributes['hamburger'] ?? null;

// A key missing from a block saved by an older version gets the block's default (block.json).
$orientation = $layout['orientation'] ?? 'is-horizontal';
$isWrapMultipleLine = $layout['isWrapMultipleLine'] ?? true;
$displayMenu = $hamburger['displayMenu'] ?? 'mobile';

$align = ($orientation === 'is-vertical') ? 'vertical-align-' . ( $layout['verticalAlignment'] ?? 'left' ) : 'horizontal-align-' . ( $layout['alignment'] ?? 'left' );

$className = "$prefix $orientation $displayMenu ". ( $isWrapMultipleLine ? '' : 'no-wrap' ) ." $align";
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'
>
	<div class='<?php echo esc_attr( $className ) ?>'>
		<?php echo wp_kses( $content, BBlocks\Inc\Utils::allowedInnerHTML() ); ?>
	</div>
</div>


