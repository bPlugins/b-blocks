<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksTableCell-' );
$tagName = in_array( $attributes['tagName'] ?? 'td', [ 'td', 'th' ], true ) ? $attributes['tagName'] : 'td';
$colSpan = $attributes['settings']['colSpan'] ?? 1;
$rowSpan = $attributes['settings']['rowSpan'] ?? 1;
$styles = $attributes['styles'] ?? [];
$alignment = $styles['alignment']['desktop'] ?? '';
$normal = $styles['normal'] ?? [];
$hover = $styles['hover'] ?? [];
$transition = $hover['transition'] ?? '';

// Shared by the table head, body, footer, row and cell blocks: whichever renders first defines it, so all five
// files must keep the same copy. Every value is checked before it reaches the CSS, so a saved value can't end
// the rule, close the style element or load a file: anything that fails its check prints nothing.
if ( ! function_exists( 'b_blocks_table_cell_isValidCSS' ) ) {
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
}

// The CSS goes to the page through WordPress (wp_add_inline_style), after the block's own stylesheet.
wp_register_style( 'b-blocks-table-cell-inline', false, wp_style_is( 'b-blocks-table-cell-style', 'registered' ) ? [ 'b-blocks-table-cell-style' ] : [], B_BLOCKS_VERSION );
wp_enqueue_style( 'b-blocks-table-cell-inline' );
wp_add_inline_style( 'b-blocks-table-cell-inline', wp_strip_all_tags( "#$id{display:table-cell;" . ( in_array( $alignment, [ 'left', 'center', 'right', 'justify' ], true ) ? "text-align:$alignment;" : '' ) . b_blocks_table_cell_getBackgroundCSS( $normal['bg'] ?? '' ) . ( is_numeric( $transition ) && $transition > 0 ? 'transition: background ' . (float) $transition . 's ease-in-out;' : '' ) . "}#$id:hover{" . b_blocks_table_cell_getBackgroundCSS( $hover['bg'] ?? '' ) . '}' ) );
?>

<<?php echo $tagName; ?> <?php echo wp_kses_post(get_block_wrapper_attributes()); ?> id='<?php echo esc_attr( $id ); ?>' colspan='<?php echo esc_attr( is_numeric( $colSpan ) ? absint( $colSpan ) : 1 ); ?>' rowspan='<?php echo esc_attr( is_numeric( $rowSpan ) ? absint( $rowSpan ) : 1 ); ?>'>
  <?php echo $content; ?>
</<?php echo $tagName; ?>>
