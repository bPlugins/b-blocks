<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$id = wp_unique_id( 'bBlocksTable-' );

if ( ! empty( $attributes['datatables']['enabled'] ) ) {
	$language = is_array( $attributes['datatables']['language'] ?? null ) ? $attributes['datatables']['language'] : [];

	// The block's default labels are translated here, so the page script needs no wp-i18n. The author's own stay.
	$defaults = [
		'Search:'                                     => __( 'Search:', 'b-blocks' ),
		/* translators: _MENU_ is replaced by the list of row numbers: keep it as it is */
		'Show _MENU_ entries'                         => __( 'Show _MENU_ entries', 'b-blocks' ),
		/* translators: _START_, _END_ and _TOTAL_ are replaced by numbers: keep them as they are */
		'Showing _START_ to _END_ of _TOTAL_ entries' => __( 'Showing _START_ to _END_ of _TOTAL_ entries', 'b-blocks' ),
		'No data available in table'                  => __( 'No data available in table', 'b-blocks' ),
		'No matching records found'                   => __( 'No matching records found', 'b-blocks' ),
		'First'                                       => __( 'First', 'b-blocks' ),
		'Last'                                        => __( 'Last', 'b-blocks' ),
		'Next'                                        => __( 'Next', 'b-blocks' ),
		'Previous'                                    => __( 'Previous', 'b-blocks' ),
	];
	array_walk_recursive( $language, static function ( &$label ) use ( $defaults ) {
		$label = is_string( $label ) ? ( $defaults[ $label ] ?? $label ) : $label;
	} );

	// Texts without a setting, by the names DataTables gives them (option "language").
	$attributes['datatables']['language'] = array_merge( $language, [
		'infoEmpty'      => __( 'Showing 0 to 0 of 0 entries', 'b-blocks' ),
		/* translators: _MAX_ is replaced by a number: keep it as it is */
		'infoFiltered'   => __( '(filtered from _MAX_ total entries)', 'b-blocks' ),
		'loadingRecords' => __( 'Loading...', 'b-blocks' ),
		'lengthLabels'   => [ '-1' => __( 'All', 'b-blocks' ) ],
		'aria'           => [
			'orderable'        => ': ' . __( 'Activate to sort', 'b-blocks' ),
			'orderableRemove'  => ': ' . __( 'Activate to remove sorting', 'b-blocks' ),
			'orderableReverse' => ': ' . __( 'Activate to invert sorting', 'b-blocks' ),
			'pagination'       => __( 'Pagination', 'b-blocks' ),
			'paginate'         => [
				'first'    => $defaults['First'],
				'last'     => $defaults['Last'],
				'next'     => $defaults['Next'],
				'previous' => $defaults['Previous'],
			],
		],
		'select'         => [
			'rows' => [
				'0' => '',
				'1' => __( '1 row selected', 'b-blocks' ),
				/* translators: %d: number of selected table rows */
				'_' => __( '%d rows selected', 'b-blocks' ),
			],
		],
		'buttons'        => [
			'copy'            => __( 'Copy', 'b-blocks' ),
			'print'           => __( 'Print', 'b-blocks' ),
			'colvis'          => __( 'Column visibility', 'b-blocks' ),
			'copyTitle'       => __( 'Copy to clipboard', 'b-blocks' ),
			'copySuccess'     => [
				'1' => __( 'Copied one row to clipboard', 'b-blocks' ),
				/* translators: %d: number of copied table rows */
				'_' => __( 'Copied %d rows to clipboard', 'b-blocks' ),
			],
			'copyKeys'        => __( 'Press Ctrl or ⌘ + C to copy the table data to your clipboard. To cancel, click this message or press Escape.', 'b-blocks' ),
			'printErrorTitle' => __( 'Unable to open print view', 'b-blocks' ),
			'printErrorMsg'   => __( 'Please allow popups in your browser for this site to be able to view the print view.', 'b-blocks' ),
		],
	] );
}
?>

<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() escapes its output. ?> id='<?php echo esc_attr( $id ); ?>' data-attributes='<?php echo esc_attr( BBlocks\Inc\Sanitize::json( $attributes ) ); ?>'>

<div class="b-blocks-table-innerBlocks-contents">
	<table class='b-blocks-table-main-container'>
		<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- InnerBlocks pre-rendered content, escaped by core block pipeline. ?>
	</table>
</div>
</div>