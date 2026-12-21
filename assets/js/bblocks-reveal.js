/*
 * bBlocks scroll reveal (GPL-2.0-or-later), with assets/css/bblocks-reveal.css.
 * Adds .aos-animate to every [data-aos] element when it scrolls into view (or the page jumps past it) and removes
 * it when the element goes back below the screen, so the effect plays again on the next scroll down. data-aos-duration and
 * data-aos-delay are milliseconds. Elements that blocks render later (React) are picked up as they appear.
 * No settings, no network requests.
 */
( function () {
	'use strict';

	if ( 'undefined' === typeof window.IntersectionObserver ) {
		// Very old browser: show everything without the effect.
		document.addEventListener( 'DOMContentLoaded', function () {
			document.querySelectorAll( '[data-aos]' ).forEach( function ( el ) {
				el.classList.add( 'aos-animate' );
			} );
		} );
		return;
	}

	var observer = new IntersectionObserver( function ( entries ) {
		entries.forEach( function ( entry ) {
			if ( entry.boundingClientRect.top > 0 && ! entry.isIntersecting ) {
				// Below the screen again: plays on the next scroll down.
				entry.target.classList.remove( 'aos-animate' );
			} else {
				// On screen, or already scrolled past (fast scroll, anchor link): shown.
				entry.target.classList.add( 'aos-animate' );
			}
		} );
	}, { rootMargin: '0px 0px -120px 0px' } );

	// The observer reports only crossings: an element the page jumps over (below the screen → above it, or back)
	// is shown or reset here.
	var watched = [];
	var pending = false;
	window.addEventListener( 'scroll', function () {
		if ( pending ) {
			return;
		}
		pending = true;
		window.requestAnimationFrame( function () {
			pending = false;
			watched.forEach( function ( el ) {
				var rect = el.getBoundingClientRect();
				if ( rect.bottom < 0 ) {
					el.classList.add( 'aos-animate' );
				} else if ( rect.top > window.innerHeight ) {
					el.classList.remove( 'aos-animate' );
				}
			} );
		} );
	}, { passive: true } );

	var time = function ( value ) {
		var ms = parseFloat( value );
		return isFinite( ms ) && ms >= 0 ? ms + 'ms' : '';
	};

	var watch = function ( el ) {
		if ( el.dataset.bblocksReveal ) {
			return;
		}
		el.dataset.bblocksReveal = '1';
		el.classList.add( 'aos-init' );
		el.style.transitionDuration = time( el.getAttribute( 'data-aos-duration' ) );
		el.style.transitionDelay = time( el.getAttribute( 'data-aos-delay' ) );
		watched.push( el );
		observer.observe( el );
	};

	var scan = function ( root ) {
		if ( root.matches && root.matches( '[data-aos]' ) ) {
			watch( root );
		}
		if ( root.querySelectorAll ) {
			root.querySelectorAll( '[data-aos]' ).forEach( watch );
		}
	};

	var start = function () {
		scan( document );

		new MutationObserver( function ( mutations ) {
			mutations.forEach( function ( mutation ) {
				if ( 'attributes' === mutation.type ) {
					watch( mutation.target );
					return;
				}
				mutation.addedNodes.forEach( function ( node ) {
					if ( 1 === node.nodeType ) {
						scan( node );
					}
				} );
			} );
		} ).observe( document.body, { childList: true, subtree: true, attributes: true, attributeFilter: [ 'data-aos' ] } );
	};

	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', start );
	} else {
		start();
	}
}() );
