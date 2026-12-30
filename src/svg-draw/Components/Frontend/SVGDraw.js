import { useEffect, useRef } from 'react';

import defaultSvg from '../../../../assets/icons/cloud-solid.svg';
import { drawLines } from '../../utils/drawLines';
import SafeSVG from '../../../utils/SafeSVG';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import oldClass from '../../../utils/oldClass';

const SVGDraw = ({ attributes }) => {
	const { icon, options, style } = attributes;
	const { type } = icon;
	const { strokeWidth } = style;

	const svgRef = useRef(null);
	useEffect(() => {
		drawLines(svgRef.current, options);
		if (type.iconType === 'upload') {
			const time = setTimeout(() => drawLines(svgRef.current, options), 300);
			return () => clearTimeout(time);
		}
	}, []);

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
			<div ref={svgRef} className={`bBlocksSvgDrawIcon${oldClass('react-svg-drawing')}${oldClass('svdr-svg-wrapper')}`} style={SVGStyle} >
				{/* undefined takes the file's own height away: the block's size settings and CSS set it. */}
				<SafeSVG src={icon.upload} isOwn={icon.isOwn} fallback={defaultSvg} height={undefined} />
			</div>
		)}
		{type.svgType === 'custom' && (
			<div ref={svgRef} className={`bBlocksSvgDrawIcon${oldClass('react-svg-drawing')}${oldClass('svdr-svg-wrapper')}`} style={SVGStyle} dangerouslySetInnerHTML={{ __html: sanitizeHtml( icon.custom ) }} ></div>
		)}
	</div>
};
export default SVGDraw;