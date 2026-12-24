import { __, sprintf } from '@wordpress/i18n';
import { InspectorControls, BlockControls, AlignmentToolbar } from '@wordpress/block-editor';
import { PanelBody, PanelRow, TextControl, ToggleControl, RangeControl, SelectControl, __experimentalUnitControl as UnitControl, __experimentalNumberControl as NumberControl, Tooltip, Button, Dashicon } from '@wordpress/components';

import { Label, Background, ColorControl, HelpPanel } from '../../../../../../bpl-tools/Components';
import { gearIcon } from '../../../../../../bpl-tools/utils/icons';
import { pxUnit, perUnit, emUnit } from '../../../../../../bpl-tools/utils/options';
import { primaryColor, primaryColor300, secondaryColor } from '../../../../../../bpl-tools/utils/data';

import { pluginSlug, chartDocs } from '../../../../utils/data';
import { prefix } from '../../../utils/data';

const types = [
	{ label: __('Line', 'b-blocks'), value: 'line' },
	{ label: __('Bar', 'b-blocks'), value: 'bar' },
	{ label: __('Pie', 'b-blocks'), value: 'pie' },
	{ label: __('Radar', 'b-blocks'), value: 'radar' },
	{ label: __('Doughnut', 'b-blocks'), value: 'doughnut' },
	{ label: __('Polar Area', 'b-blocks'), value: 'polarArea' },
];
const pointStyles = [
	{ label: __('Circle', 'b-blocks'), value: 'circle' },
	{ label: __('Cross', 'b-blocks'), value: 'cross' },
	{ label: __('Cross Rot', 'b-blocks'), value: 'crossRot' },
	{ label: __('Dash', 'b-blocks'), value: 'dash' },
	{ label: __('Line', 'b-blocks'), value: 'line' },
	{ label: __('Rect', 'b-blocks'), value: 'rect' },
	{ label: __('Rect Rounded', 'b-blocks'), value: 'rectRounded' },
	{ label: __('Rect Rot', 'b-blocks'), value: 'rectRot' },
	{ label: __('Star', 'b-blocks'), value: 'star' },
	{ label: __('Triangle', 'b-blocks'), value: 'triangle' },
];

const Settings = ({ attributes, setAttributes }) => {
	const { data, type, background, textColor, isXScale, isXGridLine, isYScale, isYGridLine, gridLineColor, width, height, alignment, isTitle, title, titleFontSize, titleColor, isSubtitle, subtitle, subtitleFontSize, subtitleColor, isDownload } = attributes;

	const getRandomColor = () => {
		const letters = '0123456789abcdef';
		let color = '#';
		for (let i = 0; i < 6; i++) {
			color += letters[Math.floor(Math.random() * 16)];
		}
		return color;
	}

	const updateData = (property, index, val, childProp = false, childI = false) => {
		const newData = { ...data }
		if (false !== childI && childProp) {
			newData[property][index][childProp][childI] = val;
		} else if (childProp) {
			newData[property][index][childProp] = val;
		} else {
			newData[property][index] = val;
		}
		setAttributes({ data: newData });
	}

	const addDataset = () => {
		let newDatasets = [];
		for (let i = 0; i < data.datasets.length; i++) {
			newDatasets.push({
				label: data.datasets[i].label,
				data: [...data.datasets[i].data, Math.ceil(Math.random() * 20)],
				backgroundColor: [...data.datasets[i].backgroundColor, primaryColor300],
				borderColor: [...data.datasets[i].borderColor, primaryColor],
				tension: data.datasets[i].tension,
				borderWidth: data.datasets[i].borderWidth,
				hoverBorderWidth: data.datasets[i].hoverBorderWidth,
				pointRadius: data.datasets[i].pointRadius,
				pointHoverRadius: data.datasets[i].pointHoverRadius,
				pointStyle: data.datasets[i].pointStyle
			})
		}

		setAttributes({
			data: {
				labels: [...data.labels, `Data ${data.labels.length + 1}`],
				datasets: [...newDatasets]
			}
		});
	}
	const removeDataset = (index) => {
		let newDatasets = [];
		for (let i = 0; i < data.datasets.length; i++) {
			newDatasets.push({
				label: data.datasets[i].label,
				data: [...data.datasets[i].data.slice(0, index), ...data.datasets[i].data.slice(index + 1)],
				backgroundColor: [...data.datasets[i].backgroundColor.slice(0, index), ...data.datasets[i].backgroundColor.slice(index + 1)],
				borderColor: [...data.datasets[i].borderColor.slice(0, index), ...data.datasets[i].borderColor.slice(index + 1)],
				tension: data.datasets[i].tension,
				borderWidth: data.datasets[i].borderWidth,
				hoverBorderWidth: data.datasets[i].hoverBorderWidth,
				pointRadius: data.datasets[i].pointRadius,
				pointHoverRadius: data.datasets[i].pointHoverRadius,
				pointStyle: data.datasets[i].pointStyle
			})
		}

		setAttributes({
			data: {
				labels: [...data.labels.slice(0, index), ...data.labels.slice(index + 1)],
				datasets: [...newDatasets]
			}
		});
	}

	const addDatasetValue = () => {
		let newData = [];
		let newBackgroundColor = [];
		let newBorderColor = [];
		for (let i = 0; i < data.labels.length; i++) {
			const newRandomColor = getRandomColor();

			newData.push(Math.ceil(Math.random() * 20));
			newBackgroundColor.push(`${newRandomColor}33`);
			newBorderColor.push(newRandomColor);
		}

		setAttributes({
			data: {
				labels: [...data.labels],
				datasets: [...data.datasets, {
					label: `Dataset Value ${data.datasets.length + 1}`,
					data: newData,
					backgroundColor: newBackgroundColor,
					borderColor: newBorderColor,
					tension: 0.4,
					borderWidth: 2,
					hoverBorderWidth: 2,
					pointRadius: 3,
					pointHoverRadius: 4,
					pointStyle: 'rectRounded'
				}]
			}
		});
	}

	const removeDatasetValue = (index) => {
		setAttributes({
			data: {
				labels: [...data.labels],
				datasets: [...data.datasets.slice(0, index), ...data.datasets.slice(index + 1)]
			}
		});
	}

	const duplicateDatasetValue = (index) => {
		setAttributes({
			data: {
				labels: [...data.labels],
				datasets: [...data.datasets, { ...data.datasets[index] }]
			}
		});
	}

	return <>
		<InspectorControls>
			<HelpPanel slug={pluginSlug} docsLink={chartDocs} />


			<PanelBody className='bPlPanelBody addRemoveItems' title={__('Add or Remove Datasets', 'b-blocks')}>
				{data.labels.map((label, labelIndex) => <PanelRow key={labelIndex}>
					<Label className=''>{/* translators: %d: label number */ sprintf(__('Label %d:', 'b-blocks'), labelIndex + 1)}</Label>
					<TextControl value={label} onChange={val => updateData('labels', labelIndex, val)} />

					<Tooltip text={__('Remove this Dataset', 'b-blocks')} placement='top' position='top'>
						<Button className='removeDataset' onClick={e => {
							e.preventDefault();
							removeDataset(labelIndex);
						}}><Dashicon icon='no' /></Button>
					</Tooltip>
				</PanelRow>)}

				<div className='addItem bPlMT10 bPlMB10'>
					<Button label={__('Add New Dataset', 'b-blocks')} onClick={addDataset}><Dashicon icon='plus' />{__('Add New Dataset', 'b-blocks')}</Button>
				</div>

				{data.datasets.map((dataset, datasetIndex) => <PanelBody key={datasetIndex} className='bPlPanelBody editItem' title={/* translators: %d: dataset number */ sprintf(__('Dataset Value %d:', 'b-blocks'), datasetIndex + 1)} initialOpen={0 !== datasetIndex ? false : true}>
					<PanelRow>
						<Label className=''>{__('Label:', 'b-blocks')}</Label>
						<TextControl value={dataset.label} onChange={val => updateData('datasets', datasetIndex, val, 'label')} />
					</PanelRow>

					{data.labels.map((label, labelIndex) => <PanelRow key={labelIndex} className={`${prefix}DatasetEdit`}>
						<Label className=''>{`${label}:`}</Label>

						<NumberControl className='chartDataValue' value={dataset.data[labelIndex]} onChange={val => updateData('datasets', datasetIndex, parseFloat(val), 'data', labelIndex)} />

						<Tooltip text={__('Dataset Background Color', 'b-blocks')} placement='top' position='top'>
							<ColorControl className='chartBGColor' label='' value={dataset.backgroundColor[labelIndex]} onChange={val => updateData('datasets', datasetIndex, val, 'backgroundColor', labelIndex)} />
						</Tooltip>

						<Tooltip text={__('Dataset Border Color', 'b-blocks')} placement='top' position='top'>
							<ColorControl label='' value={dataset.borderColor[labelIndex]} onChange={val => updateData('datasets', datasetIndex, val, 'borderColor', labelIndex)} />
						</Tooltip>
					</PanelRow>)}

					<NumberControl className='bPlMT20' label={__('Border Width:', 'b-blocks')} labelPosition='left' value={dataset.borderWidth} onChange={val => {
						// const newData = produce(data, draft => {
						// 	draft['datasets'][datasetIndex]['borderWidth'] = parseFloat(val);
						// 	draft['datasets'][datasetIndex]['hoverBorderWidth'] = parseFloat(val);
						// });
						const newData = { ...data }
						newData['datasets'][datasetIndex]['borderWidth'] = parseFloat(val);
						newData['datasets'][datasetIndex]['hoverBorderWidth'] = parseFloat(val);
						setAttributes({ data: newData });
					}} />

					<NumberControl className='bPlMT15' label={__('Point Size:', 'b-blocks')} labelPosition='left' value={dataset.pointRadius} onChange={val => updateData('datasets', datasetIndex, parseFloat(val), 'pointRadius')} />

					<NumberControl className='bPlMT15' label={__('Point Hover Size:', 'b-blocks')} labelPosition='left' value={dataset.pointHoverRadius} onChange={val => updateData('datasets', datasetIndex, parseFloat(val), 'pointHoverRadius')} />

					<PanelRow className='bPlMT10'>
						<Label className=''>{__('Point Style:', 'b-blocks')}</Label>
						<SelectControl value={dataset.pointStyle} onChange={val => updateData('datasets', datasetIndex, val, 'pointStyle')} options={pointStyles} />
					</PanelRow>

					<PanelRow className='itemAction'>
						<Button className='removeItem' label={__('Remove', 'b-blocks')} onClick={e => {
							e.preventDefault();
							removeDatasetValue(datasetIndex);
						}}><Dashicon icon='no' />{__('Remove', 'b-blocks')}</Button>

						<Button className='duplicateItem' label={__('Duplicate', 'b-blocks')} onClick={e => {
							e.preventDefault();
							duplicateDatasetValue(datasetIndex);
						}}>{gearIcon}{__('Duplicate', 'b-blocks')}</Button>
					</PanelRow>
				</PanelBody>)}

				<div className='addItem'>
					<Button label={__('Add Dataset Value', 'b-blocks')} onClick={addDatasetValue}><Dashicon icon='plus' />{__('Add Dataset Value', 'b-blocks')}</Button>
				</div>
			</PanelBody>


			<PanelBody className='bPlPanelBody' title={__('Chart Settings', 'b-blocks')} initialOpen={false}>
				<PanelRow>
					<Label className=''>{__('Type:', 'b-blocks')}</Label>
					<SelectControl value={type} onChange={val => setAttributes({ type: val })} options={types} />
				</PanelRow>
				<small>{__("Use single dataset value for 'Pie', 'Doughnut', and 'Polar Area'", 'b-blocks')}</small>

				<UnitControl className='bPlMT20' label={__('Width:', 'b-blocks')} labelPosition='left' value={width} onChange={val => setAttributes({ width: val })} units={[pxUnit(), perUnit(), emUnit()]} />

				<UnitControl className='bPlMT20' label={__('Height:', 'b-blocks')} labelPosition='left' value={height} onChange={val => setAttributes({ height: val })} units={[pxUnit(), perUnit(), emUnit()]} />

				<Background className='bPlMT20' label={__('Background:', 'b-blocks')} value={background} onChange={val => setAttributes({ background: val })} defaults={{ color: '#0000' }} />

				<ColorControl label={__('Text Color:', 'b-blocks')} value={textColor} onChange={val => setAttributes({ textColor: val })} defaultColor='#666' />

				<ToggleControl className='bPlMT20' label={__('Show X Scale', 'b-blocks')} checked={isXScale} onChange={val => setAttributes({ isXScale: val })} />

				{isXScale && <ToggleControl label={__('Show X Grid Line', 'b-blocks')} checked={isXGridLine} onChange={val => setAttributes({ isXGridLine: val })} />}

				<ToggleControl className='bPlMT20' label={__('Show Y Scale', 'b-blocks')} checked={isYScale} onChange={val => setAttributes({ isYScale: val })} />

				{isYScale && <ToggleControl label={__('Show Y Grid Line', 'b-blocks')} checked={isYGridLine} onChange={val => setAttributes({ isYGridLine: val })} />}

				{(isXGridLine || isYGridLine) && <ColorControl label={__('Grid Line Color:', 'b-blocks')} value={gridLineColor} onChange={val => setAttributes({ gridLineColor: val })} defaultColor='#0000001a' />}
			</PanelBody>


			<PanelBody className='bPlPanelBody' title={__('Title & Subtitle Settings', 'b-blocks')} initialOpen={false}>
				<ToggleControl label={__('Show Title', 'b-blocks')} checked={isTitle} onChange={val => setAttributes({ isTitle: val })} />
				{isTitle && <>
					<PanelRow>
						<Label className=''>{__('Title:', 'b-blocks')}</Label>
						<TextControl value={title} onChange={val => setAttributes({ title: val })} />
					</PanelRow>

					<Label>{__('Title Font Size:', 'b-blocks')}</Label>
					<RangeControl value={titleFontSize} onChange={val => setAttributes({ titleFontSize: val })} min={0} max={80} step={1} allowReset={true} resetFallbackValue={22} initialPosition={22} />

					<ColorControl label={__('Title Color:', 'b-blocks')} value={titleColor} onChange={val => setAttributes({ titleColor: val })} defaultColor={primaryColor} />
				</>}

				<ToggleControl className='bPlMT20' label={__('Show Subtitle', 'b-blocks')} checked={isSubtitle} onChange={val => setAttributes({ isSubtitle: val })} />
				{isSubtitle && <>
					<PanelRow>
						<Label className=''>{__('Subtitle:', 'b-blocks')}</Label>
						<TextControl value={subtitle} onChange={val => setAttributes({ subtitle: val })} />
					</PanelRow>

					<Label>{__('Subtitle Font Size:', 'b-blocks')}</Label>
					<RangeControl value={subtitleFontSize} onChange={val => setAttributes({ subtitleFontSize: val })} min={0} max={80} step={1} allowReset={true} resetFallbackValue={13} initialPosition={13} />

					<ColorControl label={__('Subtitle Color:', 'b-blocks')} value={subtitleColor} onChange={val => setAttributes({ subtitleColor: val })} defaultColor={secondaryColor} />
				</>}
			</PanelBody>


			<PanelBody className='bPlPanelBody' title={__('Download Settings', 'b-blocks')} initialOpen={false}>
				<ToggleControl label={__('Download Button', 'b-blocks')} checked={isDownload} onChange={val => setAttributes({ isDownload: val })} />
			</PanelBody>
		</InspectorControls>


		<BlockControls>
			<AlignmentToolbar value={alignment} onChange={val => setAttributes({ alignment: val })} describedBy={__('Chart Alignment', 'b-blocks')} alignmentControls={[
				{ title: __('Chart in left', 'b-blocks'), align: 'left', icon: 'align-left' },
				{ title: __('Chart in center', 'b-blocks'), align: 'center', icon: 'align-center' },
				{ title: __('Chart in right', 'b-blocks'), align: 'right', icon: 'align-right' }
			]} />
		</BlockControls>
	</>;
};
export default Settings;