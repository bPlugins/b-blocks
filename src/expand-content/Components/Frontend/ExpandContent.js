import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const ExpandContent = ({ attributes, id, templateContent }) => {
	const { layout = {}, buttons = {} } = attributes;

	const previewHeight = layout.previewHeight || '200px';

	const showMore = buttons.showMore || 'Show More';
	const showLess = buttons.showLess || 'Show Less';
	const isShowCollapse = buttons.isShowCollapse !== false;
	const persistState = buttons.persistState === true;
	const alignment = buttons.alignment || 'center';

	const innerRef = useRef(null);
	const [isExpanded, setIsExpanded] = useState(false);

	const [isShort, setIsShort] = useState(null);

	const [naturalHeight, setNaturalHeight] = useState(0);

	// Each block of each page remembers its own state. Sites with plain links have the page in the search part (?page_id=2).
	const storageKey = persistState ? `bBlocksExpandContent:${window.location.pathname}${window.location.search}:${id}` : null;

	useLayoutEffect(() => {
		const inner = innerRef.current;
		if (!inner || !templateContent) return;

		if (templateContent.dataset.moved !== '1') {
			const nodes = Array.from(templateContent.childNodes);
			inner.append(...nodes);
			templateContent.dataset.moved = '1';
		}

		if (storageKey) {
			try {
				if (window.sessionStorage.getItem(storageKey) === 'open') {
					setIsExpanded(true);
				}
			} catch (e) {
				// sessionStorage may be unavailable (private mode / disabled).
			}
		}
	}, []);

	useEffect(() => {
		const inner = innerRef.current;
		if (!inner) return;

		const measure = () => {
			const natural = inner.scrollHeight;
			setNaturalHeight(natural);
			// The browser turns the saved height (200px, 10rem, 40vh) into pixels, on a property that draws nothing here.
			// A height it can't use, such as 50% or -5px, hides nothing, so no button is needed.
			inner.style.outlineOffset = previewHeight;
			const limit = inner.style.outlineOffset ? parseFloat(window.getComputedStyle(inner).outlineOffset) : -1;
			inner.style.outlineOffset = '';
			// +1px tolerance for sub-pixel rounding.
			setIsShort(limit < 0 || natural <= limit + 1);
		};

		// Measure after a frame so fonts / images can size first.
		const raf = requestAnimationFrame(measure);

		let ro = null;
		if (typeof window.ResizeObserver === 'function') {
			ro = new window.ResizeObserver(measure);
			ro.observe(inner);
		}

		return () => {
			cancelAnimationFrame(raf);
			if (ro) ro.disconnect();
		};
	}, [previewHeight]);


	useEffect(() => {
		if (!storageKey) return;
		try {
			if (isExpanded) {
				window.sessionStorage.setItem(storageKey, 'open');
			} else {
				window.sessionStorage.removeItem(storageKey);
			}
		} catch (e) {
			// Ignore storage failures.
		}
	}, [isExpanded, storageKey]);

	const toggle = () => setIsExpanded((v) => !v);


	const isClamped = isShort === false && !isExpanded;

	const showButton = isShort === false && !(isExpanded && !isShowCollapse);

	const innerStyle = isExpanded && naturalHeight
		? { maxHeight: `${naturalHeight}px` }
		: undefined;

	return (
		<div className='b-blocks-expand-content-wrapper'>

			<div
				className={`b-blocks-expand-content-innerBlocks${isClamped ? ' is-clamped' : ''}`}
				ref={innerRef}
				style={innerStyle}
			/>

			<div className='b-blocks-expand-content-toggle-button-container' data-align={alignment}>
				{showButton && (
					<button
						type='button'
						className={`b-blocks-expand-content-toggle-button ${isExpanded ? 'is-showLess' : 'is-showMore'}`}
						aria-expanded={isExpanded}
						onClick={toggle}
					>
						{isExpanded ? showLess : showMore}
					</button>
				)}
			</div>

		</div>
	);
};

export default ExpandContent;
