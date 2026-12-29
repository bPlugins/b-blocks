export const chartConfig = (attributes) => {
	const { data, textColor, isXScale, isXGridLine, isYScale, isYGridLine, gridLineColor, isTitle, title, titleFontSize, titleColor, isSubtitle, subtitle, subtitleFontSize, subtitleColor } = attributes;
	// Chart.js throws on a type it does not know.
	const type = ['line', 'bar', 'pie', 'radar', 'doughnut', 'polarArea', 'bubble', 'scatter'].includes(attributes.type) ? attributes.type : 'line';

	return {
		type,
		data,
		options: {
			maintainAspectRatio: false,
			plugins: {
				legend: {
					position: 'top',

					labels: {
						usePointStyle: true,
						color: textColor
					}
				},
				title: {
					display: isTitle,
					text: title,
					color: titleColor,
					font: {
						size: titleFontSize,
						family: 'Roboto',
					},
					padding: {
						bottom: 10
					}
				},
				subtitle: {
					display: isSubtitle,
					text: subtitle,
					color: subtitleColor,
					font: {
						size: subtitleFontSize,
						family: 'Roboto',
					},
					padding: {
						bottom: 15
					}
				},
				tooltip: {
					position: 'nearest',
					usePointStyle: true,
					// Chart.js 4 dropped the pie / doughnut / polar area tooltip text of 3.x: keep "Label: value" with no title.
					...(['pie', 'doughnut', 'polarArea'].includes(type) ? { callbacks: { title: () => '', label: ({ label, formattedValue }) => `${label}: ${formattedValue}` } } : {})
				}
			},
			scales: {
				x: {
					display: isXScale,
					ticks: {
						color: textColor
					},
					grid: {
						display: isXGridLine,
						color: gridLineColor
					}
				},
				y: {
					display: isYScale,
					beginAtZero: true,
					ticks: {
						color: textColor
					},
					grid: {
						display: isYGridLine,
						color: gridLineColor
					}
				}
			}
		}
	}
};