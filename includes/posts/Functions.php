<?php
namespace BBlocks\Inc\Posts;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Functions{	
	static function wordCount( $content ) {
		return $content ? count( preg_split( 
			'/[\s]+/',
			preg_replace( '/(<([^>]+)>)/i', '', $content )
		) ) : 0;
	}

	static function applyContentFilter( $rawContent ){

		$textAllowedHTML = [ 'a' => [ 'href' => [], 'title' => [] ], 'br' => [], 'em' => [], 'strong' => [] ];
		$innerAllowedHTML = array_merge( [ 'span' => [ $textAllowedHTML ] ], $textAllowedHTML );
		$allowedHTML = array_merge( [ 'p' => [ $innerAllowedHTML ] ], $innerAllowedHTML );
		$content = wp_kses( $rawContent, $allowedHTML );
		$plainText = trim( wp_strip_all_tags( $content ?? '' ) );

		return $plainText;
	}

	/**
	 * The excerpt or the text of a listed post, as plain text. WordPress's own filters run on it, with that post set up, so
	 * a membership plugin hides here what it hides on the post's page.
	 */
	private static function filteredText( $post, $isContent ) {
		if ( ! $isContent && '' === trim( $post->post_excerpt ) ) {
			return '';
		}

		$current         = $GLOBALS['post'] ?? null;
		$GLOBALS['post'] = $post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- put back below.
		setup_postdata( $post );

		if ( $isContent ) {
			$text = self::contentText( $post );
		} else {
			$text = apply_filters( 'the_excerpt', get_the_excerpt( $post ) ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WordPress's own filter.
		}

		$GLOBALS['post'] = $current; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
		if ( $current instanceof \WP_Post ) {
			setup_postdata( $current );
		}

		return self::applyContentFilter( $text );
	}

	/**
	 * The post's text the way WordPress makes an excerpt of it (wp_trim_excerpt()): only text blocks and the containers
	 * around them render, so a post that lists itself never ends and no block loads its files. A block that is drawn on the
	 * server (it can hide its text from some visitors) is left out.
	 */
	private static function contentText( $post ) {
		$allow = static function ( $blocks ) {
			// Our own containers are drawn on the server too, and show their blocks to everyone.
			$own = [ 'b-blocks/container', 'b-blocks/row', 'b-blocks/column', 'b-blocks/advanced-tabs', 'b-blocks/carousel', 'b-blocks/carousel-slide', 'b-blocks/expand-content', 'b-blocks/media-text-section', 'b-blocks/services', 'b-blocks/timeline', 'b-blocks/timeline-item', 'b-blocks/toggle-content', 'b-blocks/table', 'b-blocks/table-head', 'b-blocks/table-body', 'b-blocks/table-footer', 'b-blocks/table-row', 'b-blocks/table-cell' ];
			foreach ( \WP_Block_Type_Registry::get_instance()->get_all_registered() as $name => $type ) {
				if ( ! $type->is_dynamic() ) {
					$own[] = $name;
				}
			}
			return array_merge( (array) $blocks, $own );
		};

		add_filter( 'excerpt_allowed_blocks', $allow );
		add_filter( 'excerpt_allowed_wrapper_blocks', $allow );
		$text = excerpt_remove_blocks( strip_shortcodes( $post->post_content ) );
		remove_filter( 'excerpt_allowed_blocks', $allow );
		remove_filter( 'excerpt_allowed_wrapper_blocks', $allow );

		// The blocks are rendered already.
		$removed = remove_filter( 'the_content', 'do_blocks', 9 );
		$text    = apply_filters( 'the_content', $text ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WordPress's own filter.
		if ( $removed ) {
			add_filter( 'the_content', 'do_blocks', 9 );
		}

		return $text;
	}

	static function arrangedPosts ( $posts, $postType, $fImgSize = 'full', $metaDateFormat = 'M j, Y', $isExcerptFromContent = false, $excerptLength = 25, $isExcerpt = true ) {
		$arranged = [];

		$excerptLength = (int)$excerptLength;

		// Only taxonomies visitors may view.
		$taxOfPostType = array_filter( array_diff( get_object_taxonomies( $postType ), array( 'post_format', 'category' ) ), 'is_taxonomy_viewable' );

		foreach( $posts as $post ){
			$id = $post->ID;
			$content = preg_replace( '/(<([^>]+)>)/i', '', $post->post_content );
			$contentWords = self::wordCount( $content );

			$thumbnail = [
				'url' => get_the_post_thumbnail_url( $post, $fImgSize ),
				'alt' => get_post_meta( get_post_thumbnail_id( $id ), '_wp_attachment_image_alt', true )
			];

			$taxonomies = [];
			foreach ( $taxOfPostType as $key => $slug ) {
				$terms = wp_get_post_terms( $id, $slug );

				$links = '';
				foreach( $terms as $index => $t ){
					$link = get_term_link( $t->slug, $slug );
					if ( is_wp_error( $link ) ) {
						continue;
					}
					$terms[$index]->link = $link;

					$links .= '<a href="' . esc_url( $link ) . '" rel="' . esc_attr( $slug ) . '">' . esc_html( $t->name ) . '</a>';
				};
				$taxonomies[$slug] = $links;
			}

			// The text goes into the page only when the block shows it.
			$contentOrExcerptArr = [];
			if ( $isExcerpt ) {
				$text                = self::filteredText( $post, $isExcerptFromContent );
				$contentOrExcerptArr = $isExcerptFromContent ? [ 'content' => $excerptLength > -1 ? wp_trim_words( $text, $excerptLength, '' ) : $text ] : [ 'excerpt' => $text ];
			}

			$arranged[] = array_merge( [
				'id' => $id,
				'link' => get_permalink( $post ),
				'name' => $post->post_name,
				'thumbnail' => $thumbnail,
				'title' => $post->post_title,
				'author' => [
					'name' => get_the_author_meta( 'display_name', $post->post_author ),
					'link' => get_author_posts_url( $post->post_author )
				],
				'date' => $post->post_date,
				'date' => get_the_date( $metaDateFormat, $id ),
				'dateGMT' => $post->post_date_gmt,
				'modifiedDate' => $post->post_modified,
				'modifiedDateGMT' => $post->post_modified_gmt,
				'commentCount' => $post->comment_count,
				'commentStatus' => $post->comment_status,
				'categories' => [
					'coma' => get_the_category_list( ', ', '', $id ),
					'space' => get_the_category_list( ' ', '', $id )
				],
				'taxonomies' => $taxonomies,
				'readTime' => [
					'min' => floor( $contentWords / 200 ),
					'sec' => floor( $contentWords % 200 / ( 200 / 60 ) )
				],
				'status' => $post->post_status
			], $contentOrExcerptArr );
		}

		return $arranged;
	}
}