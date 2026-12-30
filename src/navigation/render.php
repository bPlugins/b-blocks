<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksNavigation';
$id = wp_unique_id( "$prefix-" );

// The attributes read here, each by its name.
$layout = $attributes['layout'] ?? null;
$hamburger = $attributes['hamburger'] ?? null;

// A key missing from a block saved by an older version, or saved as something else than text, gets the block's default
// (block.json).
$orientation = isset( $layout['orientation'] ) && is_string( $layout['orientation'] ) ? $layout['orientation'] : 'is-horizontal';
$isWrapMultipleLine = $layout['isWrapMultipleLine'] ?? true;
$displayMenu = isset( $hamburger['displayMenu'] ) && is_string( $hamburger['displayMenu'] ) ? $hamburger['displayMenu'] : 'mobile';

$alignKey = 'is-vertical' === $orientation ? 'verticalAlignment' : 'alignment';
$align = ( 'is-vertical' === $orientation ? 'vertical-align-' : 'horizontal-align-' ) . ( isset( $layout[ $alignKey ] ) && is_string( $layout[ $alignKey ] ) ? $layout[ $alignKey ] : 'left' );

$className = "$prefix $orientation $prefix-$displayMenu ". ( $isWrapMultipleLine ? '' : "$prefix-no-wrap " ) ."$prefix-$align";
$className .= BBlocks\Inc\RegisterBlocks::oldClass( "$displayMenu ". ( $isWrapMultipleLine ? '' : 'no-wrap ' ) . $align );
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


