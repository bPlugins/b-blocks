import { useEffect, useRef, useState } from 'react';
// import SVG from 'react-inlinesvg';

import { drawLines } from '../../../utils/drawLines';
import { cloudIcon } from '../../../utils/icons';
import { sanitizeHtml } from '../../../../utils/sanitizeHtml';

const SVGDrawBackend = ({ attributes }) => {
	const { icon, options, style } = attributes;
	const { type } = icon;
	const { strokeWidth } = style;
	const svgRef = useRef(null);
	// eslint-disable-next-line no-unused-vars
	const [animationSettings, setAnimationSettings] = useState(options);
	// const [iconProps, setIconProps] = useState(icon);

	// useEffect(() => {
	// 	if (icon.type !== iconProps) {
	// 		setIconProps(icon.type);
	// 		drawLines(svgRef.current, options);
	// 	}
	// }, [iconProps, icon]);


	useEffect(() => {
		const animation = drawLines(svgRef.current, options);
		return () => { animation?.cancel(); };
	}, [svgRef.current?.querySelectorAll('svg'), options, animationSettings]);

	const SVGStyle = {
		// fill,
		// stroke: strokeColor,
		strokeWidth,
	};

	return <div className='bBlocksSvgDrawWrap svdr-icon-draw-wrapper'>
		{type.svgType === 'icon' &&
			type.iconType === 'library' &&
			icon.library && (
				<div ref={svgRef} className='bBlocksSvgDrawIcon react-svg-drawing svdr-svg-wrapper' style={SVGStyle} dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon.library ) }} ></div>
			)}
		{type.svgType === 'icon' && type.iconType === 'upload' && (
			<div ref={svgRef} className='bBlocksSvgDrawIcon react-svg-drawing svdr-svg-wrapper' style={SVGStyle} 
			dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon.upload || cloudIcon ) }} 
			>
				{/* <SVG src={icon.upload || defaultSvg} height='auto' /> */}
			</div>
		)}
		{type.svgType === 'custom' && (
			<div ref={svgRef} className='bBlocksSvgDrawIcon react-svg-drawing svdr-svg-wrapper' style={SVGStyle} dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon.custom ) }} ></div>
		)}
	</div>
};

export default SVGDrawBackend;
