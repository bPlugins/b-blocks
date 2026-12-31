import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { __experimentalBorderBoxControl as BorderBoxControl, Dashicon, Flex, PanelBody, PanelRow, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOption as ToggleGroupControlOption, __experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import { Background, BoxControl, ColorControl, Device, Label, Typography } from '../../../../../../../bpl-tools/Components';
import { getBoxCSS } from '../../../../../../../bpl-tools/utils/getCSS';

// Filter bar (Style tab): alignment, gap and button padding per screen, typography, and the colours, background, border and
// radius (per screen) of a button: normal, hover (and keyboard focus) and active (the chosen category).
const FilterStyle = ({ attributes, setAttributes, device }) => {
	const { filterStyle = {} } = attributes;
	const [state, setState] = useState('normal');
	// One line per change, in place of the same spread in every control below.
	const setStyle = (key, val) => setAttributes({ filterStyle: { ...filterStyle, [key]: val } });

	return <PanelBody className='bPlPanelBody' title={__('Filter Bar', 'b-blocks')} initialOpen={false}>
		<PanelRow>
			<Flex justify='flex-start'><Label className=''>{__('Alignment:', 'b-blocks')}</Label> <Device /></Flex>
			<ToggleGroupControl __next40pxDefaultSize __nextHasNoMarginBottom label={__('Alignment', 'b-blocks')} hideLabelFromVision value={filterStyle?.[device]?.align || ''} onChange={val => setStyle(device, { ...filterStyle?.[device], align: val })}>
				<ToggleGroupControlOptionIcon label={__('Start', 'b-blocks')} value='flex-start' icon={<Dashicon icon='editor-alignleft' />} />
				<ToggleGroupControlOptionIcon label={__('Center', 'b-blocks')} value='center' icon={<Dashicon icon='editor-aligncenter' />} />
				<ToggleGroupControlOptionIcon label={__('End', 'b-blocks')} value='flex-end' icon={<Dashicon icon='editor-alignright' />} />
			</ToggleGroupControl>
		</PanelRow>

		{/* Gap per screen. A gap saved before it had screens (filterStyle.gap, every screen) shows as the desktop value, and
		moves into filterStyle.desktop.gap when desktop is changed. */}
		<UnitControl className='bPlMT20' __next40pxDefaultSize label={<Flex justify='flex-start'>{__('Gap', 'b-blocks')} <Device /></Flex>} labelPosition='edge' placeholder='10' value={filterStyle?.[device]?.gap || ('desktop' === device ? filterStyle?.gap : '') || ''} onChange={val => ('desktop' === device ? setAttributes({ filterStyle: { ...filterStyle, gap: '', desktop: { ...filterStyle?.desktop, gap: val } } }) : setStyle(device, { ...filterStyle?.[device], gap: val }))} />

		<Typography className='bPlMT20' label={__('Typography:', 'b-blocks')} value={filterStyle?.typo} onChange={val => setStyle('typo', val)} />

		<BoxControl key={`filter-padding-${device}`} className='bPlMT10' label={<Flex justify='flex-start'>{__('Padding', 'b-blocks')} <Device /></Flex>} values={filterStyle?.[device]?.padding} onChange={val => setStyle(device, { ...filterStyle?.[device], padding: val })} />

		<ToggleGroupControl className='bPlMT20' __next40pxDefaultSize __nextHasNoMarginBottom isBlock label={__('State', 'b-blocks')} hideLabelFromVision value={state} onChange={val => setState(val || 'normal')}>
			<ToggleGroupControlOption label={__('Normal', 'b-blocks')} value='normal' />
			<ToggleGroupControlOption label={__('Hover', 'b-blocks')} value='hover' />
			<ToggleGroupControlOption label={__('Active', 'b-blocks')} value='active' />
		</ToggleGroupControl>
		<ColorControl key={`filter-color-${state}`} className='bPlMT10' label={__('Text Color:', 'b-blocks')} value={filterStyle?.[state]?.color} onChange={val => setStyle(state, { ...filterStyle?.[state], color: val })} />
		<Background key={`filter-bg-${state}`} className='bPlMT10' label={__('Background:', 'b-blocks')} value={filterStyle?.[state]?.bg} isImage={false} onChange={val => setStyle(state, { ...filterStyle?.[state], bg: val })} />
		<BorderBoxControl key={`filter-border-${state}`} className='bPlMT10' __next40pxDefaultSize label={__('Border', 'b-blocks')} value={filterStyle?.[state]?.border} onChange={val => setStyle(state, { ...filterStyle?.[state], border: val })} />
		{/* Radius per state and screen. A radius saved before it had states and screens (filterStyle.radius: the button on
		every screen) shows as Normal / Desktop, and moves into filterStyle.normal.radius.desktop when that is changed. */}
		<BoxControl key={`filter-radius-${state}-${device}`} className='bPlMT10' label={<Flex justify='flex-start'>{__('Border Radius', 'b-blocks')} <Device /></Flex>} values={('normal' === state && 'desktop' === device && !getBoxCSS(filterStyle?.normal?.radius?.desktop)) ? filterStyle?.radius : filterStyle?.[state]?.radius?.[device]} onChange={val => ('normal' === state && 'desktop' === device ? setAttributes({ filterStyle: { ...filterStyle, radius: { top: '', right: '', bottom: '', left: '' }, normal: { ...filterStyle?.normal, radius: { ...filterStyle?.normal?.radius, desktop: val } } } }) : setStyle(state, { ...filterStyle?.[state], radius: { ...filterStyle?.[state]?.radius, [device]: val } }))} />
	</PanelBody>;
};
export default FilterStyle;
