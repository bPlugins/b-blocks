<?php
/**
 * Functions the blocks' render.php files call. A render.php runs once per block on the page, so it cannot
 * declare a function itself: they are declared here, once, when the plugin loads.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Table head, body, footer, row and cell (src/table-*/render.php). Every value is checked before it reaches the
// CSS, so a saved value can't end the rule, close the style element or load a file: anything that fails its
// check prints nothing.
// "property: value;" when the whole value matches $pattern; otherwise ''.
function b_blocks_table_cell_isValidCSS( $property, $value, $pattern ) {
	$value = is_string( $value ) || is_int( $value ) || is_float( $value ) ? trim( (string) $value ) : '';

	return '' !== $value && preg_match( $pattern, $value ) ? "$property: $value;" : '';
}

function b_blocks_table_cell_getBackgroundCSS( $bg, $isSolid = true, $isGradient = true, $isImage = true ) {
	$bg = is_array( $bg ) ? $bg : [];
	$type = $bg['type'] ?? 'solid';
	$color = $bg['color'] ?? '';
	$gradient = $bg['gradient'] ?? 'linear-gradient(135deg, #0040E3, #18D4FD)';
	$image = is_array( $bg['image'] ?? null ) ? $bg['image'] : [];
	$position = $bg['position'] ?? 'center center';
	$attachment = $bg['attachment'] ?? '';
	$repeat = $bg['repeat'] ?? '';
	$size = $bg['size'] ?? '';
	$overlayColor = $bg['overlayColor'] ?? '';

	// A color: hex, a color name, a color function or var() without brackets inside, or color-mix() of those.
	$colorPattern = '/^(#[0-9a-f]{3,8}|[a-z]+|(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|var)\([a-z0-9_#.,%\s\/+-]*\)|color-mix\((?:[a-z0-9_#.,%\s\/+-]|(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|var)\([a-z0-9_#.,%\s\/+-]*\))*\))$/i';
	// Up to four keywords or numbers with a unit: "center center", "left 20px", "cover", "50% auto".
	$keywordsPattern = '/^([a-z-]+|-?[0-9.]+(px|%|em|rem|vw|vh)?)(\s+([a-z-]+|-?[0-9.]+(px|%|em|rem|vw|vh)?)){0,3}$/i';

	if ( 'gradient' === $type && $isGradient ) {
		// Letters, numbers, # % . , / + - and spaces in balanced brackets, and no function but gradients, colors, color-mix() and var().
		$gradient = is_string( $gradient ) ? trim( $gradient ) : '';
		preg_match_all( '/([a-z-]+)\s*\(/i', $gradient, $functions );
		$isGradientValid = preg_match( '/^(?:[a-z0-9#%.,\s\/+-]|(\((?:[a-z0-9#%.,\s\/+-]|(?1))*\)))+$/i', $gradient )
			&& ! array_diff( array_map( 'strtolower', $functions[1] ), [ 'linear-gradient', 'radial-gradient', 'conic-gradient', 'repeating-linear-gradient', 'repeating-radial-gradient', 'repeating-conic-gradient', 'rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color', 'color-mix', 'var' ] );
		$styles = $isGradientValid ? "background: $gradient;" : '';
	} elseif ( 'image' === $type && $isImage ) {
		// A web address only, without quotes, brackets or backslashes, so it stays inside url('').
		$imgUrl = str_replace( [ "'", '"', '(', ')', '\\' ], '', esc_url_raw( is_string( $image['url'] ?? null ) ? $image['url'] : '' ) );
		$styles = ( '' !== $imgUrl ? "background: url('$imgUrl');" : 'background: none;' )
			. b_blocks_table_cell_isValidCSS( 'background-color', $overlayColor, $colorPattern )
			. b_blocks_table_cell_isValidCSS( 'background-position', $position, $keywordsPattern )
			. b_blocks_table_cell_isValidCSS( 'background-size', $size, $keywordsPattern )
			. b_blocks_table_cell_isValidCSS( 'background-repeat', $repeat, '/^(repeat|no-repeat|repeat-x|repeat-y|space|round|initial)$/' )
			. b_blocks_table_cell_isValidCSS( 'background-attachment', $attachment, '/^(scroll|fixed|local|initial)$/' )
			. 'background-blend-mode: overlay;';
	} else {
		$styles = $isSolid ? b_blocks_table_cell_isValidCSS( 'background', $color, $colorPattern ) : '';
	}

	return $styles;
}

// GIF (src/gif/render.php).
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

// Breadcrumb (src/breadcrumb/render.php).
function bBlocks_breadcrumb_build_crumbs( $show_home, $home_label ) {
	$crumbs = array();

	if ( $show_home ) {
		$crumbs[] = array(
			'label' => $home_label,
			'url'   => home_url( '/' ),
		);
	}

	if ( is_front_page() ) {
		if ( ! empty( $crumbs ) ) {
			$crumbs[ count( $crumbs ) - 1 ]['url'] = '';
		}
		return $crumbs;
	}

	if ( is_home() ) {
		$blog_page_id = get_option( 'page_for_posts' );
		if ( $blog_page_id ) {
			$crumbs[] = array(
				'label' => get_the_title( $blog_page_id ),
				'url'   => '',
			);
		} else {
			$crumbs[] = array(
				'label' => __( 'Blog', 'b-blocks' ),
				'url'   => '',
			);
		}
		return $crumbs;
	}

	if ( is_404() ) {
		$crumbs[] = array(
			'label' => __( '404 Not Found', 'b-blocks' ),
			'url'   => '',
		);
		return $crumbs;
	}

	if ( is_search() ) {
		$crumbs[] = array(
			'label' => sprintf( /* translators: %s: search terms. */ __( 'Search: %s', 'b-blocks' ), get_search_query() ),
			'url'   => '',
		);
		return $crumbs;
	}

	if ( is_author() ) {
		$crumbs[] = array(
			'label' => sprintf( /* translators: %s: author name. */ __( 'Author: %s', 'b-blocks' ), get_the_author() ),
			'url'   => '',
		);
		return $crumbs;
	}

	if ( is_date() ) {
		if ( is_year() ) {
			$crumbs[] = array(
				'label' => get_the_date( 'Y' ),
				'url'   => '',
			);
		} elseif ( is_month() ) {
			$crumbs[] = array(
				'label' => get_the_date( 'Y' ),
				'url'   => get_year_link( get_the_date( 'Y' ) ),
			);
			$crumbs[] = array(
				'label' => get_the_date( 'F' ),
				'url'   => '',
			);
		} elseif ( is_day() ) {
			$crumbs[] = array(
				'label' => get_the_date( 'Y' ),
				'url'   => get_year_link( get_the_date( 'Y' ) ),
			);
			$crumbs[] = array(
				'label' => get_the_date( 'F' ),
				'url'   => get_month_link( get_the_date( 'Y' ), get_the_date( 'm' ) ),
			);
			$crumbs[] = array(
				'label' => get_the_date( 'j' ),
				'url'   => '',
			);
		}
		return $crumbs;
	}

	if ( is_category() || is_tag() || is_tax() ) {
		$term = get_queried_object();
		if ( $term && ! is_wp_error( $term ) ) {
			// Add parent terms.
			if ( $term->parent ) {
				$ancestors = get_ancestors( $term->term_id, $term->taxonomy );
				$ancestors = array_reverse( $ancestors );
				foreach ( $ancestors as $ancestor_id ) {
					$ancestor = get_term( $ancestor_id, $term->taxonomy );
					if ( $ancestor && ! is_wp_error( $ancestor ) ) {
						$crumbs[] = array(
							'label' => $ancestor->name,
							'url'   => get_term_link( $ancestor ),
						);
					}
				}
			}
			$crumbs[] = array(
				'label' => $term->name,
				'url'   => '',
			);
		}
		return $crumbs;
	}

	if ( is_post_type_archive() ) {
		$post_type_obj = get_queried_object();
		if ( $post_type_obj ) {
			$crumbs[] = array(
				'label' => $post_type_obj->label,
				'url'   => '',
			);
		}
		return $crumbs;
	}

	if ( is_singular() ) {
		$post = get_queried_object();

		if ( 'post' === $post->post_type ) {
			$categories = get_the_category( $post->ID );
			if ( ! empty( $categories ) ) {
				$category = $categories[0];
				// Add parent categories.
				if ( $category->parent ) {
					$ancestors = get_ancestors( $category->term_id, 'category' );
					$ancestors = array_reverse( $ancestors );
					foreach ( $ancestors as $ancestor_id ) {
						$ancestor = get_term( $ancestor_id, 'category' );
						if ( $ancestor && ! is_wp_error( $ancestor ) ) {
							$crumbs[] = array(
								'label' => $ancestor->name,
								'url'   => get_term_link( $ancestor ),
							);
						}
					}
				}
				$crumbs[] = array(
					'label' => $category->name,
					'url'   => get_term_link( $category ),
				);
			}
		} elseif ( 'page' !== $post->post_type ) {
			// Custom post type: add archive link.
			$post_type_obj = get_post_type_object( $post->post_type );
			if ( $post_type_obj && $post_type_obj->has_archive ) {
				$crumbs[] = array(
					'label' => $post_type_obj->labels->name,
					'url'   => get_post_type_archive_link( $post->post_type ),
				);
			}
		}

		// Page ancestors.
		if ( 'page' === $post->post_type && $post->post_parent ) {
			$ancestors = get_ancestors( $post->ID, 'page' );
			$ancestors = array_reverse( $ancestors );
			foreach ( $ancestors as $ancestor_id ) {
				// The title of a draft or private page only for a visitor who may read that page.
				if ( ! is_post_publicly_viewable( $ancestor_id ) && ! current_user_can( 'read_post', $ancestor_id ) ) {
					continue;
				}
				$crumbs[] = array(
					'label' => get_the_title( $ancestor_id ),
					'url'   => get_permalink( $ancestor_id ),
				);
			}
		}

		$crumbs[] = array(
			'label' => get_the_title( $post->ID ),
			'url'   => '',
		);
		return $crumbs;
	}

	return $crumbs;
}
