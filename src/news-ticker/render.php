<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */

// Only post types visitors may view (never form entries or another private type); otherwise posts.
$post_type = isset( $attributes['postType'] ) && is_string( $attributes['postType'] ) && is_post_type_viewable( $attributes['postType'] ) ? $attributes['postType'] : 'post';
$selected_posts = isset( $attributes['selectedPosts'] ) && is_array( $attributes['selectedPosts'] ) ? array_filter( array_map( 'absint', $attributes['selectedPosts'] ) ) : array();
$selected_categories = isset( $attributes['selectedCategories'] ) && is_array( $attributes['selectedCategories'] ) ? array_filter( array_map( 'absint', $attributes['selectedCategories'] ) ) : array();
$select_all_categories = isset( $attributes['selectAllCategories'] ) ? $attributes['selectAllCategories'] : false;
$enable_click = isset( $attributes['enableClick'] ) ? $attributes['enableClick'] : true;

// The style values go into style attributes, so each one must be a value of its own kind: a value that is not is
// left out, as the browser already ignored it. A color: hex, a color name, or a color function / var() without
// brackets inside (as in table-cell/render.php).
$color_pattern = '/^(#[0-9a-f]{3,8}|[a-z]+|(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|var)\([a-z0-9_#.,%\s\/+-]*\))$/i';
$speed = isset( $attributes['speed'] ) && is_numeric( $attributes['speed'] ) ? (float) $attributes['speed'] : 50;
$text_color = (string) ( $attributes['textColor'] ?? '#ffffff' );
$text_color = preg_match( $color_pattern, $text_color ) ? $text_color : '';
$background_color = (string) ( $attributes['backgroundColor'] ?? '#667eea' );
$background_color = preg_match( $color_pattern, $background_color ) ? $background_color : '';
// A number of pixels (the Font Size control saves a number).
$font_size = isset( $attributes['fontSize'] ) && is_numeric( $attributes['fontSize'] ) ? (float) $attributes['fontSize'] : ( isset( $attributes['fontSize'] ) ? '' : 15 );
$font_weight = (string) ( $attributes['fontWeight'] ?? '400' );
$font_weight = preg_match( '/^([1-9]00|normal|bold|bolder|lighter)$/', $font_weight ) ? $font_weight : '';
// Font names, quotes, commas and spaces only (the Font Family list saves e.g. "Times New Roman", serif).
$font_family = (string) ( $attributes['fontFamily'] ?? '' );
$font_family = preg_match( '/^[a-z0-9 ,"\'_-]+$/i', $font_family ) ? $font_family : '';
$heading_text = $attributes['headingText'] ?? 'News:';
// The block's default text is shown translated, the author's own as typed.
if ( 'News:' === $heading_text ) {
	$heading_text = __( 'News:', 'b-blocks' );
}

if ( $select_all_categories && ! empty( $selected_categories ) ) {
	$taxonomies = get_object_taxonomies( $post_type, 'objects' );
	$tax_query = array();
	
	if ( ! empty( $taxonomies ) ) {
		foreach ( $taxonomies as $taxonomy ) {
			if ( $taxonomy->publicly_queryable ) {
				$tax_query[] = array(
					'taxonomy' => $taxonomy->name,
					'field' => 'term_id',
					'terms' => $selected_categories,
				);
				break;
			}
		}
	}
	
	$args = array(
		'post_type' => $post_type,
		// The newest 100: a ticker never needs more, and the query stays small on big sites.
		'posts_per_page' => 100,
		'post_status' => 'publish',
		'orderby' => 'date',
		'order' => 'DESC',
	);
	
	if ( ! empty( $tax_query ) ) {
		$args['tax_query'] = $tax_query;
	}
} elseif ( ! empty( $selected_posts ) ) {
	$args = array(
		'post_type' => $post_type,
		'post__in' => $selected_posts,
		'posts_per_page' => count( $selected_posts ),
		'post_status' => 'publish',
		'orderby' => 'post__in',
	);
} else {
	return;
}

$query = new WP_Query( $args );

if ( ! $query->have_posts() ) {
	return;
}

$wrapper_attributes = get_block_wrapper_attributes( array(
	'data-speed' => esc_attr( $speed ),
	'data-enable-click' => esc_attr( $enable_click ? '1' : '0' ),
	'style' => ( $background_color ? 'background-color: ' . $background_color . ';' : '' ) . ( $text_color ? ' color: ' . $text_color . ';' : '' ),
) );

$item_style = ( $text_color ? 'color: ' . $text_color . ';' : '' )
	. ( '' !== $font_size ? ' font-size: ' . $font_size . 'px;' : '' )
	. ( $font_weight ? ' font-weight: ' . $font_weight . ';' : '' )
	. ( $font_family ? ' font-family: ' . $font_family . ';' : '' );

$item_class = 'bBlocksNewsTickerItem' . \BBlocks\Inc\RegisterBlocks::oldClass( 'news-ticker-item' ) . ( $enable_click ? '' : ' bBlocksNewsTickerNoClick' . \BBlocks\Inc\RegisterBlocks::oldClass( 'no-click' ) );
?>

<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>>

	<div class="bBlocksNewsTickerWrapper<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'news-ticker-wrapper' ) ); ?>">
		<div class="bBlocksNewsTickerLabel<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'news-ticker-label' ) ); ?>" style="background-color: rgba(0, 0, 0, 0.2);<?php echo $text_color ? esc_attr( ' color: ' . $text_color . ';' ) : ''; ?>">
			<?php echo esc_html( $heading_text ); ?>
		</div>
		<div class="bBlocksNewsTickerContent<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'news-ticker-content' ) ); ?>">
			<div class="bBlocksNewsTickerItems<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'news-ticker-items' ) ); ?>" style="--bBlocks-ticker-speed: <?php echo esc_attr( $speed ); ?>s;">
				<?php
				while ( $query->have_posts() ) {
					$query->the_post();
					?>
					<span class="<?php echo esc_attr( $item_class ); ?>" style="<?php echo esc_attr( $item_style ); ?>">
						<?php if ( $enable_click ) : ?>
							<a href="<?php echo esc_url( get_permalink() ); ?>">
								<?php echo esc_html( get_the_title() ); ?>
							</a>
						<?php else : ?>
							<?php echo esc_html( get_the_title() ); ?>
						<?php endif; ?>
					</span>
					<?php
				}
				wp_reset_postdata();
				?>
			</div>
			</div>
	</div>
</div>
