<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksPosts';
$id = wp_unique_id( "$prefix-" );

use BBlocks\Inc\Posts\Posts as Posts;

// The attributes read here, each by its name.
$layout = $attributes['layout'] ?? null;
$align = $attributes['align'] ?? null;

if( 'ticker' === $layout ){
	wp_enqueue_script( 'bblocks-easy-ticker' );
}

$skeletonAllowedTags = [
	'div'		=> [ 'class' => [], 'id' => [] ],
	'article'	=> [ 'class' => [] ],
	'span'		=> [ 'class' => [] ],
];
?>
<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes( [ 'class' => "free align$align" ] ); ?>
	id='<?php echo esc_attr( $id ); ?>'
	data-attributes='<?php echo esc_attr( wp_json_encode( $attributes ) ); ?>'
>
	<pre id='firstPosts' style='display: none;'>
		<?php echo esc_html( wp_json_encode( Posts::getPosts( $attributes ) ) ) ?>
	</pre>

	<?php echo wp_kses( Posts::loadingPlaceholder( $attributes, $prefix ), $skeletonAllowedTags ); ?>
</div>