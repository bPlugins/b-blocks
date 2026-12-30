import { useEffect, useRef } from 'react';
import { __ } from '@wordpress/i18n';

import { chartConfig } from '../../utils/config';
import { prefix } from '../../utils/data';
import oldClass from '../../../utils/oldClass';

const RenderChart = ({ attributes, id, isBackend = false }) => {
	const { data, type, textColor, isXScale, isXGridLine, isYScale, isYGridLine, gridLineColor, isTitle, title, titleFontSize, titleColor, isSubtitle, subtitle, subtitleFontSize, subtitleColor, isDownload } = attributes;

	const chartCtxWrap = useRef(null);
	const downloadChart = useRef(null);

	const dependency = isBackend ? [data, type, textColor, isXScale, isXGridLine, isYScale, isYGridLine, gridLineColor, isTitle, title, titleFontSize, titleColor, isSubtitle, subtitle, subtitleFontSize, subtitleColor, isDownload, chartCtxWrap.current] : []

	useEffect(() => {
		if (isBackend) {
			chartCtxWrap.current.innerHTML = '<canvas></canvas>';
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
		{isDownload && <div className={`bBlocksChartDownloadArea${oldClass('downloadArea')}`}>
			<div className={`bBlocksChartDownload${oldClass('downloadChart')}`} ref={downloadChart}>{__('Download Chart', 'b-blocks')}</div>
		</div>}

		<div className={prefix} ref={chartCtxWrap}>
			<canvas role='img' aria-label={isTitle && title ? title : __('Chart', 'b-blocks')} />
		</div>
	</>
}
export default RenderChart;