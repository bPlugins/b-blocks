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

const LANGUAGE_KEYS = [ 'search', 'lengthMenu', 'info', 'emptyTable', 'zeroRecords' ];
const PAGINATE_KEYS = [ 'first', 'last', 'next', 'previous' ];
const LAYOUT_CONTROLS = [ 'pageLength', 'search', 'info', 'paging' ];

const cleanLabels = ( labels, keys ) => Object.fromEntries(
	keys.filter( ( key ) => 'string' === typeof labels?.[ key ] ).map( ( key ) => [ key, sanitizeHtml( labels[ key ] ) ] )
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
		cfg.lengthMenu = [ [ 5, 10, 25, 50, 100, -1 ], [ '5', '10', '25', '50', '100', 'All' ] ];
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
	if ( dt.language ) {
		cfg.language = {
			...cleanLabels( dt.language, LANGUAGE_KEYS ),
			paginate: cleanLabels( dt.language.paginate, PAGINATE_KEYS ),
		};
	}

	// Layout — set slots explicitly: null hides the slot, omitting it lets DT use its default.
	const layoutSlots = {};
	[ 'topStart', 'topEnd', 'bottomStart', 'bottomEnd' ].forEach( ( slot ) => {
		const val = dt.layout?.[ slot ];
		layoutSlots[ slot ] = LAYOUT_CONTROLS.includes( val ) ? val : null;
	} );

	// Buttons land in an extra layout row so they don't displace other controls
	if ( dt.buttons?.enabled ) {
		const btns = buildButtonList( dt.buttons );
		if ( btns.length ) layoutSlots.top2Start = { buttons: btns };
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
