<?php
namespace BBlocks\Inc\Posts;

use BBlocks\Inc\Utils as Utils;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once B_BLOCKS_DIR_PATH . '/includes/posts/Functions.php';

class Posts{
	static function query( $attributes ){
		// The attributes read here, each by its name.
		$postType = $attributes['postType'] ?? null;
		$selectedCategories = $attributes['selectedCategories'] ?? null;
		$isPostsPerPageAll = $attributes['isPostsPerPageAll'] ?? null;
		$postsPerPage = $attributes['postsPerPage'] ?? null;
		$postsOrderBy = $attributes['postsOrderBy'] ?? null;
		$postsOrder = $attributes['postsOrder'] ?? null;
		$postsOffset = $attributes['postsOffset'] ?? null;

		// Only post types visitors may view (core's Query Loop rule): never form entries or another private type.
		// A block saved with such a type lists posts instead. Tags, taxonomy filters and include / exclude lists are
		// bBlocks Pro options: they are not read.
		$postType = is_string( $postType ?? null ) && is_post_type_viewable( $postType ) ? $postType : 'post';

		$selectedCategories = $selectedCategories ?? [];

		$defaultPostQuery = 'post' === $postType ? [
			'category__in'	=> $selectedCategories
		] : [];

		$query = array_merge( [
			'post_type'			=> $postType,
			'posts_per_page'	=> $isPostsPerPageAll ? -1 : $postsPerPage,
			'orderby'			=> $postsOrderBy,
			'order'				=> $postsOrder,
			'offset'			=> $isPostsPerPageAll ? 0 : $postsOffset,
			'has_password'		=> false,
			'post_status'		=> 'publish'
		], $defaultPostQuery );

		return $query;
	}

	static function getPosts( $attributes, $pageNumber = 1 ){
		// The attributes read here, each by its name.
		$isPostsPerPageAll = $attributes['isPostsPerPageAll'] ?? null;
		$postsPerPage = $attributes['postsPerPage'] ?? null;
		$postsOffset = $attributes['postsOffset'] ?? null;
		$postType = $attributes['postType'] ?? null;
		$isExcerptFromContent = $attributes['isExcerptFromContent'] ?? null;
		$excerptLength = $attributes['excerptLength'] ?? null;

		$attributes['isPostsPerPageAll'] = 'true' === $isPostsPerPageAll;

		$newArgs = wp_parse_args( [ 'offset' => ( $postsPerPage * ( $pageNumber - 1 ) ) + $postsOffset ], self::query( $attributes ) );
		$posts = Functions::arrangedPosts(
			get_posts( $newArgs ),
			$postType,
			'full',
			'M j, Y',
			$isExcerptFromContent || 'true' === $isExcerptFromContent,
			$excerptLength
		);

		return $posts;
	}

	static function skeletonArticle( $prefix ){
		$articleEl = "<article class='". $prefix ."Article'>
			<span class='". $prefix ."LoadingItem ". $prefix ."ElThumb'></span>
			
			<div class='". $prefix ."ElTexts'>
				<div class='". $prefix ."ElTitle'>
					<span class='". $prefix ."LoadingItem'></span>
					<span class='". $prefix ."LoadingItem'></span>
				</div>
				<div class='". $prefix ."ElMeta'>
					<span class='". $prefix ."LoadingItem'></span>
				</div>
				<div class='". $prefix ."ElExcerpt'>
					<span class='". $prefix ."LoadingItem'></span>
					<span class='". $prefix ."LoadingItem'></span>
					<span class='". $prefix ."LoadingItem'></span>
					<span class='". $prefix ."LoadingItem'></span>
				</div>
				<div class='". $prefix ."ElReadMore'>
					<span class='". $prefix ."LoadingItem'></span>
				</div>
			</div>
		</article>";

		ob_start();
			echo wp_kses( $articleEl, [ 'article' => [ 'class' => [] ], 'div' => [ 'class' => [] ], 'span' => [ 'class' => [] ] ] );
		return ob_get_clean();
	}

	static function loadingPlaceholder( $attributes, $prefix ){
		// The attributes read here, each by its name.
		$columns = $attributes['columns'] ?? null;
		$sliderHeight = $attributes['sliderHeight'] ?? null;
		$layout = $attributes['layout'] ?? null;
		$sliderIsPage = $attributes['sliderIsPage'] ?? null;
		$sliderIsPrevNext = $attributes['sliderIsPrevNext'] ?? null;
		$tickerVisible = $attributes['tickerVisible'] ?? null;
		$posts = self::getPosts( $attributes );

		// A key missing from a block saved by an older version gets the block's default (block.json).
		$colD = $columns['desktop'] ?? 3;
		$colT = $columns['tablet'] ?? 2;
		$colM = $columns['mobile'] ?? 1;
		$gridClass = $prefix ."LayoutGrid columns-$colD columns-tablet-$colT columns-mobile-$colM";

		$placeholderId = wp_unique_id( $prefix .'LoadingPlaceholder-' );

		$sliderStyles = "#$placeholderId .$prefix" . "SliderSkeleton article{
			min-height: $sliderHeight;
		}";

		ob_start(); ?>
			<div class='<?php echo esc_attr( $prefix ); ?>LoadingPlaceholder' id='<?php echo esc_attr( $placeholderId ); ?>'>
				<?php switch ( $layout ) {
					case 'grid1': ?>
						<div class='<?php echo esc_attr( $prefix ); ?>LayoutGrid1'>
							<?php foreach ( range( 1, count( $posts ) ) as $item ) {
								echo self::skeletonArticle( $prefix ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static HTML; the block's render.php also runs it through wp_kses().
							} ?>
						</div>
					<?php break;
					case 'slider':
						// The skeleton's height goes to the page through WordPress (wp_add_inline_style). Only a number with a
						// unit reaches the CSS (anything else was ignored by the browser anyway).
						if ( is_scalar( $sliderHeight ) && preg_match( '/^(\d*\.?\d+(%|[a-z]{1,5})?|auto)$/i', (string) $sliderHeight ) ) {
							wp_register_style( 'b-blocks-posts-inline', false, wp_style_is( 'b-blocks-posts-style', 'registered' ) ? [ 'b-blocks-posts-style' ] : [], B_BLOCKS_VERSION );
							wp_enqueue_style( 'b-blocks-posts-inline' );
							wp_add_inline_style( 'b-blocks-posts-inline', wp_strip_all_tags( $sliderStyles ) );
						} ?>
						<div class='<?php echo esc_attr( $prefix ); ?>SliderSkeleton'>
							<div class='swiper-wrapper'>
								<?php foreach ( range( 1, 2 ) as $item ) {
									echo self::skeletonArticle( $prefix ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static HTML; the block's render.php also runs it through wp_kses().
								} ?>
							</div>
							<?php echo $sliderIsPage ? "<div class='swiper-pagination'></div>" : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static HTML literal, no user data. ?>
							<?php echo $sliderIsPrevNext ? "<div class='swiper-button-prev'></div><div class='swiper-button-next'></div>" : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static HTML literal, no user data. ?>
						</div>
					<?php break;
					case 'ticker': ?>
						<div class='<?php echo esc_attr( $prefix ); ?>LayoutTicker'>
							<?php foreach ( range( 1, $tickerVisible ) as $item ) {
								echo self::skeletonArticle( $prefix ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static HTML; the block's render.php also runs it through wp_kses().
							} ?>
						</div>
					<?php break;
					default: ?>
						<div class='<?php echo esc_attr( $gridClass ); ?>'>
							<?php foreach ( range( 1, count( $posts ) ) as $item ) {
								echo self::skeletonArticle( $prefix ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static HTML; the block's render.php also runs it through wp_kses().
							} ?>
						</div>
					<?php break;
				} ?>
			</div>
		<?php return ob_get_clean();
	}
}