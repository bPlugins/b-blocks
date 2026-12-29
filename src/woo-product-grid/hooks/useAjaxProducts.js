import { useEffect, useRef, useState } from 'react';

import { nonceAction, queryAction, queryAttributes } from '../utils/data';

const post = ( url, fields ) => fetch( url, {
	method: 'POST',
	credentials: 'same-origin',
	headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
	body: new URLSearchParams( fields ).toString()
} );

// A cached page can be older than the nonce printed in it: ask for a fresh one once, then try again.
const query = async ( url, nonce, fields ) => {
	const res = await post( url, { ...fields, _wpnonce: nonce } );
	if ( 403 !== res.status ) return res.json();

	const fresh = await post( url, { action: nonceAction } ).then( ( r ) => r.json() );

	return post( url, { ...fields, _wpnonce: fresh?.data?.nonce || '' } ).then( ( r ) => r.json() );
};

const useAjaxProducts = ( ajaxUrl, nonce, attributes, pageNumber = 1, termId = 0, skip = false, attempt = 0, soldKey = '' ) => {
	const queryAttr = queryAttributes( attributes );

	const signature = JSON.stringify( queryAttr );
	const signatureRef = useRef( signature );
	signatureRef.current = signature;

	const latest = useRef( 0 );

	const [ data, setData ] = useState( null );
	const [ isLoading, setIsLoading ] = useState( false );

	const [ hasError, setHasError ] = useState( false );

	const mounted = useRef( true );
	useEffect( () => () => {
		mounted.current = false;
	}, [] );

	useEffect( () => {

		if ( ! ajaxUrl || ! nonce || skip ) return;

		const ticket = ++latest.current;
		const isLatest = () => mounted.current && ticket === latest.current;

		setIsLoading( true );
		setHasError( false );

		query( ajaxUrl, nonce, {
			action: queryAction,
			soldKey,
			queryAttr: signatureRef.current,
			pageNumber: String( pageNumber ),
			termId: String( termId )
		} )
			.then( ( json ) => {
				if ( ! isLatest() ) return;

				if ( json?.success ) {
					setData( json.data );
					return;
				}

				setHasError( true );
			} )
			.catch( () => {
				if ( isLatest() ) setHasError( true );
			} )
			.finally( () => {
				if ( isLatest() ) setIsLoading( false );
			} );
	}, [ ajaxUrl, nonce, soldKey, pageNumber, termId, skip, attempt ] );

	return {
		respPage: data?.page ?? 0,
		respTerm: data?.termId ?? 0,
		labels: data?.labels || {},
		products: data?.products || [],
		terms: data?.terms || [],
		maxPages: data?.maxPages || 0,
		total: data?.total || 0,
		hasWoo: false !== data?.woo,
		installUrl: data?.installUrl || '',
		hasError,
		isLoading: isLoading || ( ! data && !! nonce && ! skip && ! hasError ),
		isReady: !! data
	};
};

export default useAjaxProducts;
