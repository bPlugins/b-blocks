/*
 * bBlocks scroll reveal (GPL-2.0-or-later), with assets/css/bblocks-reveal.css.
 * Adds .bblocks-reveal-show to every [data-aos] element of a bBlocks block when it scrolls into view (or the page jumps past it) and removes
 * it when the element goes back below the screen, so the effect plays again on the next scroll down. data-aos-duration and
 * data-aos-delay are milliseconds. Elements that blocks render later (React) are picked up as they appear.
 * No settings, no network requests.
 */
( function () {
	'use strict';

	// Only elements of bBlocks blocks: a theme or plugin can use data-aos for its own effects.
	var TARGETS = '[class*="wp-block-b-blocks-"][data-aos], [class*="wp-block-b-blocks-"] [data-aos]';

	if ( 'undefined' === typeof window.IntersectionObserver ) {
		// Very old browser: show everything without the effect.
		document.addEventListener( 'DOMContentLoaded', function () {
			document.querySelectorAll( TARGETS ).forEach( function ( el ) {
				el.classList.add( 'bblocks-reveal-show' );
			} );
		} );
		return;
	}

	var observer = new IntersectionObserver( function ( entries ) {
		entries.forEach( function ( entry ) {
			if ( entry.boundingClientRect.top > 0 && ! entry.isIntersecting ) {
				// Below the screen again: plays on the next scroll down.
				entry.target.classList.remove( 'bblocks-reveal-show' );
			} else {
				// On screen, or already scrolled past (fast scroll, anchor link): shown.
				entry.target.classList.add( 'bblocks-reveal-show' );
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
					el.classList.add( 'bblocks-reveal-show' );
				} else if ( rect.top > window.innerHeight ) {
					el.classList.remove( 'bblocks-reveal-show' );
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
		el.classList.add( 'bblocks-reveal-init' );
		el.style.transitionDuration = time( el.getAttribute( 'data-aos-duration' ) );
		el.style.transitionDelay = time( el.getAttribute( 'data-aos-delay' ) );
		watched.push( el );
		observer.observe( el );
	};

	var scan = function ( root ) {
		if ( root.matches && root.matches( TARGETS ) ) {
			watch( root );
		}
		if ( root.querySelectorAll ) {
			root.querySelectorAll( TARGETS ).forEach( watch );
		}
	};

	var start = function () {
		scan( document );

		new MutationObserver( function ( mutations ) {
			mutations.forEach( function ( mutation ) {
				if ( 'attributes' === mutation.type ) {
					if ( mutation.target.matches( TARGETS ) ) {
						watch( mutation.target );
					}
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
