<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksGif';
$id = wp_unique_id( "$prefix-" );

// Generate Styles
if( !function_exists( 'bBlocksGifStyle' ) ) {
	function bBlocksGifStyle($attributes, $id, $prefix){
		$gifAlign = $attributes['gifAlign'] ?? '';
		$gifWidth = $attributes['gifWidth'] ?? '';

		$mainSl = "#$id";
		$gifSl = "$mainSl .$prefix";

		$gifW = '0px' === $gifWidth || '0%' === $gifWidth || '0em' === $gifWidth ? 'auto' : $gifWidth;

		// Only a known alignment and a number with a unit reach the CSS. Anything else (such as a saved
		// "red;}body{display:none}") is left out, as the browser already ignored an invalid value.
		$gifCSS = "$gifSl{
			" . ( in_array( $gifAlign, [ 'left', 'center', 'right', 'justify', 'start', 'end' ], true ) ? "text-align: $gifAlign;" : '' ) . "
		}
		$gifSl figure{
			" . ( is_scalar( $gifW ) && preg_match( '/^(\d*\.?\d+(%|[a-z]{1,5})?|auto)$/i', (string) $gifW ) ? "width: $gifW;" : '' ) . "
		}";

		return $gifCSS;
	}
}

$gif = $attributes['gif'] ?? null;

// The CSS goes to the page through WordPress (wp_add_inline_style), after the block's own stylesheet.
wp_register_style( 'b-blocks-gif-inline', false, wp_style_is( 'b-blocks-gif-style', 'registered' ) ? [ 'b-blocks-gif-style' ] : [], B_BLOCKS_VERSION );
wp_enqueue_style( 'b-blocks-gif-inline' );
wp_add_inline_style( 'b-blocks-gif-inline', wp_strip_all_tags( bBlocksGifStyle( $attributes, $id, $prefix ) ) );
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => 'free' ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
>
	<div class='<?php echo esc_attr( $prefix ); ?>'>
		<figure>
			<?php echo !empty( $gif ) ? "<img src='". esc_url( $gif['images']['original']['url'] ?? '' ) ."' alt='". esc_attr( $gif['title'] ?? '' ) ."' />" : ''; ?>
		</figure>
	</div>
</div>