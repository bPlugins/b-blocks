import { useEffect, useRef, useState } from 'react';

import { drawLines } from '../../../utils/drawLines';
import { cloudIcon } from '../../../utils/icons';
import { sanitizeHtml } from '../../../../utils/sanitizeHtml';
import oldClass from '../../../../utils/oldClass';

const SVGDrawBackend = ({ attributes }) => {
	const { icon, options, style } = attributes;
	const { type } = icon;
	const { strokeWidth } = style;
	const svgRef = useRef(null);
	// eslint-disable-next-line no-unused-vars
	const [animationSettings, setAnimationSettings] = useState(options);


	useEffect(() => {
		const animation = drawLines(svgRef.current, options);
		return () => { animation?.cancel(); };
	}, [svgRef.current?.querySelectorAll('svg'), options, animationSettings]);

	const SVGStyle = {
		// fill,
		// stroke: strokeColor,
		strokeWidth,
	};

	return <div className={`bBlocksSvgDrawWrap${oldClass('svdr-icon-draw-wrapper')}`}>
		{type.svgType === 'icon' &&
			type.iconType === 'library' &&
			icon.library && (
				<div ref={svgRef} className={`bBlocksSvgDrawIcon${oldClass('react-svg-drawing')}${oldClass('svdr-svg-wrapper')}`} style={SVGStyle} dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon.library ) }} ></div>
			)}
		{type.svgType === 'icon' && type.iconType === 'upload' && (
			<div ref={svgRef} className={`bBlocksSvgDrawIcon${oldClass('react-svg-drawing')}${oldClass('svdr-svg-wrapper')}`} style={SVGStyle} 
			dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon.upload || cloudIcon ) }} 
			>
			</div>
		)}
		{type.svgType === 'custom' && (
			<div ref={svgRef} className={`bBlocksSvgDrawIcon${oldClass('react-svg-drawing')}${oldClass('svdr-svg-wrapper')}`} style={SVGStyle} dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon.custom ) }} ></div>
		)}
	</div>
};

export default SVGDrawBackend;
