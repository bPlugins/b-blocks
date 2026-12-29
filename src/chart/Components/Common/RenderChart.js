import { useEffect, useRef } from 'react';

import { chartConfig } from '../../utils/config';
import { prefix } from '../../utils/data';

const RenderChart = ({ attributes, id, isBackend = false }) => {
	const { data, type, textColor, isXScale, isXGridLine, isYScale, isYGridLine, gridLineColor, isTitle, title, titleFontSize, titleColor, isSubtitle, subtitle, subtitleFontSize, subtitleColor, isDownload } = attributes;

	const chartCtxWrap = useRef(null);
	const downloadChart = useRef(null);

	const dependency = isBackend ? [data, type, textColor, isXScale, isXGridLine, isYScale, isYGridLine, gridLineColor, isTitle, title, titleFontSize, titleColor, isSubtitle, subtitle, subtitleFontSize, subtitleColor, isDownload, chartCtxWrap.current] : []

	useEffect(() => {
		if (isBackend) {
			chartCtxWrap.current.innerHTML = '';
			chartCtxWrap.current.innerHTML = `<canvas>Your browser does not support the canvas element.</canvas>`;
		}
		const doc = chartCtxWrap.current.ownerDocument;

		const chartCtx = doc.querySelector(`#${id} .${prefix} canvas`);

		const bChart = chartCtx && new Chart(chartCtx, chartConfig(attributes));
		// A chart drawn before the page's web fonts arrive keeps the fallback font: draw it again once they are loaded.
		doc.fonts?.ready.then(() => bChart?.update('none'));

		isDownload && downloadChart?.current.addEventListener('click', () => {
			const a = doc.createElement('a');
			a.href = bChart.toBase64Image();
			a.download = 'b-chart.png';
			a.click();
		});
	}, dependency);

	return <>
		{isDownload && <div className='bBlocksChartDownloadArea downloadArea'>
			<div className='bBlocksChartDownload downloadChart' ref={downloadChart}>Download Chart</div>
		</div>}

		<div className={prefix} ref={chartCtxWrap}>
			<canvas>Your browser does not support the canvas element.</canvas>
		</div>
	</>
}
export default RenderChart;