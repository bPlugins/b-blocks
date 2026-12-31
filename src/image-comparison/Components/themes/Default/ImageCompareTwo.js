import React, { useEffect, useRef, useState } from 'react';
import { prefix } from '../../../utils/data';
import useDragg from '../../hooks/useDragg';
import "./style.scss";
import oldClass from '../../../../utils/oldClass';
const ImageCompareTwo = ({ beforeLabelEl, height, afterLabelEl, beforeImg, afterImg, orientation, label, captionEl, ...props }) => {

	const [position, setPosition] = useState(50);
	const [isDragging, setIsDragging] = useState(false);
	const containerRef = useRef(null);

	useDragg(isDragging, containerRef, setPosition, setIsDragging, orientation);


	const applyHeight = () => {
		const container = containerRef.current;
		if (!container) return;

		const images = Array.from(container.querySelectorAll("img"));
		if (!images.length) return;

		const parsedHeight = parseInt(height, 10);
		const hasFixedHeight = !isNaN(parsedHeight) && parsedHeight > 0;

		let finalHeight;

		if (hasFixedHeight) {
			// Numbers and px as before; any other unit (30em, 40vw) as it was saved.
			finalHeight = /^[\d.]+(em|rem|vw|vh)$/.test(height) ? height : `${parsedHeight}px`;
		} else {
			const heights = images
				.map(img => img.getBoundingClientRect().height)
				.filter(h => h > 0);

			if (!heights.length) return;

			finalHeight = `${Math.max(...heights)}px`;
		}

		container.style.height = finalHeight;
		images.forEach(img => {
			img.style.height = finalHeight;
		});
	};

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const observer = new ResizeObserver(applyHeight);
		observer.observe(container);

		return () => observer.disconnect();
	}, []);

	return <div {...props} className={prefix}>
		<div
			ref={containerRef}
			className={`b-blocks-comparison-wrapper ${label.isShowHover ? 'b-blocks-label-hover' : ''}`}
			onMouseDown={() => setIsDragging(true)}
			onTouchStart={() => setIsDragging(true)}
		>
			<div
				className="b-blocks-image-wrapper"
			>
				<img src={beforeImg?.url} alt={beforeImg?.alt || beforeImg?.title} onLoad={applyHeight} />
				{beforeLabelEl}

			</div>
			<div
				className="b-blocks-image-wrapper"
				style={{
					clipPath: 'horizontal' === orientation ? `inset(0 0 0 ${position}%)` : `inset(${position}% 0 0 0)`
				}}
			>
				<img src={afterImg?.url} alt={afterImg?.alt || afterImg?.title} onLoad={applyHeight} />
				{afterLabelEl}
			</div>
			<div
				className={`b-blocks-comparison-slider-handle b-blocks-slider-${orientation} b-blocks-slider-default${oldClass('default')}`}
				style={{
					left: orientation === "horizontal" ? `${position}%` : "",
					top: orientation === "vertical" ? `${position}%` : "",
				}}
			>
				<div className="b-blocks-default-icon"></div>
			</div>
		</div>
		{captionEl}
	</div>
};

export default ImageCompareTwo;

