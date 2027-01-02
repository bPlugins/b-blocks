import { sanitizeHtml } from '../../utils/sanitizeHtml';

/**
 * Shared DataTables configuration builder.
 * No imports of datatables.net, so it can be safely required in both the
 * editor bundle (index.js) and the frontend bundle (view.js).
 *
 * DataTables writes labels and server rows into the page as HTML, loads labels
 * from `language.url` and takes HTML or functions in a layout slot. So only the
 * settings the block offers are passed on, and their text is cleaned first.
 */

// The settings, then the texts render.php adds. Never `url` or `ajax`: they load labels from an address.
const LANGUAGE_KEYS = [
	'search', 'lengthMenu', 'info', 'emptyTable', 'zeroRecords', 'paginate',
	'infoEmpty', 'infoFiltered', 'loadingRecords', 'lengthLabels', 'aria', 'select', 'buttons',
];
const LAYOUT_CONTROLS = [ 'pageLength', 'search', 'info', 'paging' ];

// Texts are cleaned, groups of texts (paginate, buttons, …) one by one. Anything else goes, and so do names every object
// already has (__proto__, constructor): DataTables copies the labels into its own objects.
const cleanLabels = ( labels ) => 'string' === typeof labels ? sanitizeHtml( labels ) : Object.fromEntries(
	Object.entries( labels || {} )
		.filter( ( [ key, label ] ) => ! ( key in {} ) && ( 'string' === typeof label || ( label && 'object' === typeof label ) ) )
		.map( ( [ key, label ] ) => [ key, cleanLabels( label ) ] )
);

// Text is cleaned; numbers, booleans and null cannot hold markup; a list or an object is not a cell.
const cleanCell = ( cell ) => 'string' === typeof cell ? sanitizeHtml( cell ) : ( 'object' === typeof cell ? '' : cell );

// DT_RowAttr would set any attribute (onclick, …) on the row.
const cleanRow = ( row ) => Array.isArray( row )
	? row.map( cleanCell )
	: Object.fromEntries( Object.entries( row || {} ).filter( ( [ key ] ) => 'DT_RowAttr' !== key ).map( ( [ key, cell ] ) => [ key, cleanCell( cell ) ] ) );

// The author's own server address: http or https, a full address or one of this site.
const endpointUrl = ( endpoint ) => {
	try {
		const url = new URL( endpoint, window.location.href );

		return [ 'http:', 'https:' ].includes( url.protocol ) ? url.href : '';
	} catch ( e ) {
		return '';
	}
};

/**
 * Returns the array of enabled button names in the correct DataTables order.
 *
 * @param {Object} buttons  The `datatables.buttons` sub-attribute.
 * @returns {string[]}
 */
export const buildButtonList = ( buttons ) => {
	const order = [ 'copy', 'csv', 'excel', 'pdf', 'print', 'colvis' ];
	return order.filter( ( key ) => buttons[ key ] );
};

// The Print button writes the page title and the table caption into its window as HTML, so they go in as text here. The *
// too: DataTables puts the page title in its place.
const asText = ( text ) => String( text ?? '' ).replace( /[&<>"'*]/g, ( char ) => `&#${ char.charCodeAt( 0 ) };` );
const captionAt = ( position ) => ( config, table ) => {
	const caption = table.table().container().querySelector( 'caption' );

	return caption && position === window.getComputedStyle( caption ).captionSide ? asText( caption.textContent ) : null;
};
const PRINT = {
	extend: 'print',
	title: () => asText( document.title ),
	messageTop: captionAt( 'top' ),
	messageBottom: captionAt( 'bottom' ),
	// The window's own title is text already.
	customize: ( view ) => { view.document.title = document.title; },
};

/**
 * DataTables reads the data-* settings of a header cell (data-title, data-footer, ...) and writes them into the page as
 * HTML. An author may type any data-* on a cell, so its own switch turns them into text. For both bundles.
 *
 * @param {Object} DataTable The DataTables library.
 */
export const escapeCellSettings = ( DataTable ) => { DataTable.ext.escape.attributes = true; };

/**
 * Converts the block's `datatables` attribute into a DataTables 2.x init config.
 * Returns null when `enabled` is false so callers can short-circuit cleanly.
 *
 * @param {Object}  dt            The `attributes.datatables` sub-object.
 * @param {boolean} [editorMode] When true, forces stateSave off so editor
 *                               previews don't pollute the visitor's localStorage.
 * @returns {Object|null}
 */
export const buildDtConfig = ( dt, editorMode = false ) => {
	if ( ! dt?.enabled ) return null;

	const cfg = {
		paging:      !! dt.paging?.enabled,
		searching:   !! dt.searching?.enabled,
		ordering:    !! dt.ordering?.enabled,
		info:        dt.info,
		autoWidth:   dt.autoWidth,
		stateSave:   editorMode ? false : dt.stateSave,
		searchDelay: dt.searchDelay,
	};

	// Pagination
	if ( cfg.paging ) {
		cfg.pageLength = dt.paging.pageLength;
		cfg.pagingType = dt.paging.pagingType;
		cfg.lengthMenu = [ 5, 10, 25, 50, 100, -1 ];
	}

	// Search options
	if ( cfg.searching ) {
		cfg.search = {
			smart:           dt.searching.smart,
			regex:           dt.searching.regex,
			caseInsensitive: dt.searching.caseInsensitive,
		};
	}

	// Ordering
	if ( cfg.ordering ) {
		cfg.orderMulti = dt.ordering.multiColumn;
	}

	// Extensions
	if ( dt.responsive )      cfg.responsive  = true;
	if ( dt.fixedHeader )     cfg.fixedHeader = true;
	if ( dt.select?.enabled ) cfg.select       = { style: dt.select.style };

	// Language
	cfg.language = Object.fromEntries(
		Object.entries( cleanLabels( dt.language ) ).filter( ( [ key ] ) => LANGUAGE_KEYS.includes( key ) )
	);

	// Layout — set slots explicitly: null hides the slot, omitting it lets DT use its default.
	const layoutSlots = {};
	[ 'topStart', 'topEnd', 'bottomStart', 'bottomEnd' ].forEach( ( slot ) => {
		const val = dt.layout?.[ slot ];
		layoutSlots[ slot ] = LAYOUT_CONTROLS.includes( val ) ? val : null;
	} );

	// Buttons land in an extra layout row so they don't displace other controls
	if ( dt.buttons?.enabled ) {
		const btns = buildButtonList( dt.buttons );
		if ( btns.length ) layoutSlots.top2Start = { buttons: btns.map( ( key ) => 'print' === key ? { ...PRINT } : key ) };
	}

	cfg.layout = layoutSlots;

	// Server-side processing
	const url = dt.serverSide?.enabled && dt.serverSide?.endpoint ? endpointUrl( dt.serverSide.endpoint ) : '';
	if ( url ) {
		cfg.serverSide = true;
		cfg.ajax       = {
			url,
			dataSrc: ( json ) => ( Array.isArray( json?.data ) ? json.data : [] ).map( cleanRow ),
		};
	}

	return cfg;
};
