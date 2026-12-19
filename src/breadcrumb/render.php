<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksBreadcrumb-' );
$attributes = BBlocks\Inc\Sanitize::attributes( $attributes );
// bBlocks_breadcrumb_build_crumbs(): includes/BlockFunctions.php.
// A key missing from a block saved by an older version gets the block's default (block.json).
$show_home         = $attributes['options']['isHomeShow'] ?? true;
$home_label        = $attributes['home']['label'] ?? 'Home';

$crumbs = bBlocks_breadcrumb_build_crumbs( $show_home, $home_label );

$schema = null;
if ( ! empty( $attributes['options']['isSchema'] ) ) {
	$schema_items = array();
	$pos = 1;
	foreach ( $crumbs as $c ) {
		$item = array(
			'@type'    => 'ListItem',
			'position' => $pos++,
			'name'     => $c['label'],
		);
		if ( ! empty( $c['url'] ) ) {
			$item['item'] = $c['url'];
		}
		$schema_items[] = $item;
	}

	$schema = array(
		'@context'        => 'https://schema.org',
		'@type'           => 'BreadcrumbList',
		'itemListElement' => $schema_items,
	);
}

?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>' data-crumbs='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $crumbs ) ); ?>' data-schema='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $schema ) ); ?>' ></div>

