<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$prefix = 'bBlocksContainer';
$id = wp_unique_id( "$prefix-" );

use BBlocks\Inc\Utils as Utils;

$innerBlocks = $content;

// Uploaded shapes: the page script loads only an SVG file of this site into the page (Sanitize::svgFile()).
foreach ( [ 'top', 'bottom' ] as $bBlocksContainerSide ) {
	if ( isset( $attributes['shape'][ $bBlocksContainerSide ]['uploadSvg'] ) ) {
		$bBlocksContainerSvg = (array) $attributes['shape'][ $bBlocksContainerSide ]['uploadSvg'];

		list( $bBlocksContainerSvg['url'], $bBlocksContainerSvg['isOwn'] ) = BBlocks\Inc\Sanitize::svgFile( $bBlocksContainerSvg['url'] ?? '', $bBlocksContainerSvg['id'] ?? 0 );

		$attributes['shape'][ $bBlocksContainerSide ]['uploadSvg'] = $bBlocksContainerSvg;
	}
}

$shape   = $attributes['shape'] ?? [];
$wrapper = $attributes['wrapper'] ?? [];
$content = $attributes['content'] ?? [];

$isFullWidth     = $content['isFullWidth'] ?? null;
$width           = $content['width'] ?? null;
$height          = $content['height'] ?? null;
$verticalAlign   = $content['verticalAlign'] ?? null;
$horizontalAlign = $content['horizontalAlign'] ?? null;

$bBlocksContainerLength = function ( $property, $value ) {
	return is_scalar( $value ) && preg_match( '/^(\d*\.?\d+(%|[a-z]{1,5})?|auto)$/i', (string) $value ) ? "$property: $value;" : '';
};
$bBlocksContainerAligns = [ 'start', 'center', 'end', 'flex-start', 'flex-end', 'space-between', 'space-around', 'space-evenly', 'stretch', 'baseline', 'normal', 'left', 'right' ];

$mainSl = "#$id .$prefix";
$cSl = "$mainSl .$prefix" . "Content";

$bBlocksContainerCSS = "
	#$id{
		" . $bBlocksContainerLength( 'min-height', Utils::valForZero( $wrapper['minHeight'] ?? null ) ) . "
	}
	$mainSl{
		" . ( in_array( $horizontalAlign, $bBlocksContainerAligns, true ) ? "align-items: $horizontalAlign;" : '' ) . "
		" . ( in_array( $verticalAlign, $bBlocksContainerAligns, true ) ? "justify-content: $verticalAlign;" : '' ) . "
	}
	$cSl{
 		" . $bBlocksContainerLength( 'width', $isFullWidth ? '100%' : Utils::valForZero( $width['desktop'] ?? null, '100%' ) ) . "
		" . ( is_numeric( $height ) || in_array( $height, [ 'initial', 'inherit', 'unset' ], true ) ? "flex-grow: $height;" : '' ) . "
	}
	@media only screen and (min-width:641px) and (max-width: 1024px){
		$cSl{
			" . $bBlocksContainerLength( 'width', $isFullWidth ? '100%' : Utils::valForZero( $width['tablet'] ?? null, '100%' ) ) . "
		}
	}
	@media only screen and (max-width: 640px){
		$cSl{
			" . $bBlocksContainerLength( 'width', $isFullWidth ? '100%' : Utils::valForZero( $width['mobile'] ?? null, '100%' ) ) . "
		}
	}
";


$itemsLayout = $attributes['itemsLayout'] ?? [];
if ( is_array( $itemsLayout ) && $itemsLayout ) {
	$itemsAllowed = [
		'direction' => [ 'row', 'row-reverse', 'column', 'column-reverse' ],
		'justify'   => [ 'flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly' ],
		'align'     => [ 'flex-start', 'center', 'flex-end', 'stretch', 'baseline' ],
		'wrap'      => [ 'nowrap', 'wrap', 'wrap-reverse' ],
	];

	$itemsBox      = "#$id .{$prefix}Content:not(#$id .{$prefix}Content .{$prefix}Content)";
	$itemsChildren = ":root .wp-block-b-blocks-container .$prefix .{$prefix}Content:where($itemsBox) *:where(:not(#$id .{$prefix}Content * *))";

	$itemsRanges = [
		'desktop' => '(min-width: 1025px)',
		'tablet'  => '(min-width: 641px) and (max-width: 1024px)',
		'mobile'  => '(max-width: 640px)',
	];
	$itemsValue = [ 'direction' => '', 'justify' => '', 'align' => '', 'wrap' => '', 'columnGap' => '', 'rowGap' => '' ];
	foreach ( $itemsRanges as $itemsDevice => $itemsQuery ) {

		foreach ( $itemsValue as $itemsKey => $itemsOld ) {
			$itemsNew = $itemsLayout[ $itemsDevice ][ $itemsKey ] ?? '';
			$itemsNew = is_scalar( $itemsNew ) ? (string) $itemsNew : '';

			if ( isset( $itemsAllowed[ $itemsKey ] ) ? in_array( $itemsNew, $itemsAllowed[ $itemsKey ], true ) : preg_match( '/^(0|\d*\.?\d+(px|em|rem|%|vw|vh))$/', $itemsNew ) ) {
				$itemsValue[ $itemsKey ] = $itemsNew;
			}
		}
		if ( ! array_filter( $itemsValue, 'strlen' ) ) {
			continue;
		}
		$itemsRow = in_array( $itemsValue['direction'], [ 'row', 'row-reverse' ], true );
		$bBlocksContainerCSS .= "
	@media only screen and $itemsQuery{
		$itemsBox{
			" . ( $itemsValue['direction'] ? "flex-direction: {$itemsValue['direction']};" : '' ) . "
			" . ( $itemsValue['justify'] ? "justify-content: {$itemsValue['justify']};" : '' ) . "
			" . ( $itemsValue['align'] ? "align-items: {$itemsValue['align']};" : '' ) . "
			" . ( $itemsValue['wrap'] ? "flex-wrap: {$itemsValue['wrap']};" : '' ) . "
			" . ( '' !== $itemsValue['columnGap'] ? "column-gap: {$itemsValue['columnGap']};" : '' ) . "
			" . ( '' !== $itemsValue['rowGap'] ? "row-gap: {$itemsValue['rowGap']};" : '' ) . "
		}
		$itemsChildren{
			" . ( $itemsRow ? 'width: auto;' : '' ) . "
			" . ( $itemsRow || ( $itemsValue['align'] && 'stretch' !== $itemsValue['align'] ) ? ' margin-left: 0 !important; margin-right: 0 !important;' : '' ) . "
			" . ( $itemsRow || '' !== $itemsValue['rowGap'] ? 'margin-block-start: 0;' : '' ) . "
		}
	}
";
	}
}

// The CSS goes to the page through WordPress (wp_add_inline_style), after the block's own stylesheet. A container
// inside another one is rendered first, yet its CSS must come after the outer one's (whose rules also match it), as
// its style element did: so each container's CSS goes to the front of the list.
wp_register_style( 'b-blocks-container-inline', false, wp_style_is( 'b-blocks-container-style', 'registered' ) ? [ 'b-blocks-container-style' ] : [], B_BLOCKS_VERSION );
wp_enqueue_style( 'b-blocks-container-inline' );
wp_styles()->add_data( 'b-blocks-container-inline', 'after', array_merge( [ wp_strip_all_tags( $bBlocksContainerCSS ) ], wp_styles()->get_data( 'b-blocks-container-inline', 'after' ) ?: [] ) );
?>

<div
	<?php // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is properly escaped ?>
	<?php echo get_block_wrapper_attributes(); ?> id='<?php echo esc_attr( $id ) ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>' data-bblocks-advanced='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes['advanced'] ) ); ?>'
>
	<div class='<?php echo esc_attr( $prefix ) ?>'>
		<?php if( ( $shape['top']['uploadSvg']['url'] ?? null ) || 'none' !== ( $shape['top']['type'] ?? null ) ){ ?>
			<div class='bBlocksContainerShape bBlocksContainerShapeTop<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'shaped topShaped' ) ); ?>'></div>
		<?php } ?>

		<div class='<?php echo esc_attr( $prefix ) ?>Content is-layout-constrained wp-block-b-blocks-container-is-layout-constrained'>
			<?php echo wp_kses( $innerBlocks, Utils::allowedInnerHTML() ); ?>
		</div>

		<?php if( ( $shape['bottom']['uploadSvg']['url'] ?? null ) || 'none' !== ( $shape['bottom']['type'] ?? null ) ){ ?>
			<div class='bBlocksContainerShape bBlocksContainerShapeBottom<?php echo esc_attr( \BBlocks\Inc\RegisterBlocks::oldClass( 'shaped bottomShaped' ) ); ?>'></div>
		<?php } ?>
	</div>
</div>