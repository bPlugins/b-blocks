import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { __experimentalBorderBoxControl as BorderBoxControl, Dashicon, Flex, PanelBody, PanelRow, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOption as ToggleGroupControlOption, __experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon } from '@wordpress/components';

import { Background, BoxControl, ColorControl, Device, Label, Typography } from '../../../../../../../bpl-tools/Components';
import { getBoxCSS } from '../../../../../../../bpl-tools/utils/getCSS';

// Load more button (Style tab): alignment and padding per screen, typography, and the colours, background, border and radius
// (per screen) of the button: normal, and hover (and keyboard focus).
const LoadMoreStyle = ({ attributes, setAttributes, device }) => {
	const { loadMoreStyle = {} } = attributes;
	const [state, setState] = useState('normal');
	// One line per change, in place of the same spread in every control below.
	const setStyle = (key, val) => setAttributes({ loadMoreStyle: { ...loadMoreStyle, [key]: val } });

	return <PanelBody className='bPlPanelBody' title={__('Load More Button', 'b-blocks')} initialOpen={false}>
		<PanelRow>
			<Flex justify='flex-start'><Label className=''>{__('Alignment:', 'b-blocks')}</Label> <Device /></Flex>
			<ToggleGroupControl __next40pxDefaultSize __nextHasNoMarginBottom label={__('Alignment', 'b-blocks')} hideLabelFromVision value={loadMoreStyle?.[device]?.align || ''} onChange={val => setStyle(device, { ...loadMoreStyle?.[device], align: val })}>
				<ToggleGroupControlOptionIcon label={__('Start', 'b-blocks')} value='flex-start' icon={<Dashicon icon='editor-alignleft' />} />
				<ToggleGroupControlOptionIcon label={__('Center', 'b-blocks')} value='center' icon={<Dashicon icon='editor-aligncenter' />} />
				<ToggleGroupControlOptionIcon label={__('End', 'b-blocks')} value='flex-end' icon={<Dashicon icon='editor-alignright' />} />
			</ToggleGroupControl>
		</PanelRow>

		<Typography className='bPlMT20' label={__('Typography:', 'b-blocks')} value={loadMoreStyle?.typo} onChange={val => setStyle('typo', val)} />

		<BoxControl key={`more-padding-${device}`} className='bPlMT10' label={<Flex justify='flex-start'>{__('Padding', 'b-blocks')} <Device /></Flex>} values={loadMoreStyle?.[device]?.padding} onChange={val => setStyle(device, { ...loadMoreStyle?.[device], padding: val })} />

		<ToggleGroupControl className='bPlMT20' __next40pxDefaultSize __nextHasNoMarginBottom isBlock label={__('State', 'b-blocks')} hideLabelFromVision value={state} onChange={val => setState(val || 'normal')}>
			<ToggleGroupControlOption label={__('Normal', 'b-blocks')} value='normal' />
			<ToggleGroupControlOption label={__('Hover', 'b-blocks')} value='hover' />
		</ToggleGroupControl>
		<ColorControl key={`more-color-${state}`} className='bPlMT10' label={__('Text Color:', 'b-blocks')} value={loadMoreStyle?.[state]?.color} onChange={val => setStyle(state, { ...loadMoreStyle?.[state], color: val })} />
		<Background key={`more-bg-${state}`} className='bPlMT10' label={__('Background:', 'b-blocks')} value={loadMoreStyle?.[state]?.bg} isImage={false} onChange={val => setStyle(state, { ...loadMoreStyle?.[state], bg: val })} />
		<BorderBoxControl key={`more-border-${state}`} className='bPlMT10' __next40pxDefaultSize label={__('Border', 'b-blocks')} value={loadMoreStyle?.[state]?.border} onChange={val => setStyle(state, { ...loadMoreStyle?.[state], border: val })} />
		{/* Radius per state and screen. A radius saved before it had states and screens (loadMoreStyle.radius: the button on
		every screen) shows as Normal / Desktop, and moves into loadMoreStyle.normal.radius.desktop when that is changed. */}
		<BoxControl key={`more-radius-${state}-${device}`} className='bPlMT10' label={<Flex justify='flex-start'>{__('Border Radius', 'b-blocks')} <Device /></Flex>} values={('normal' === state && 'desktop' === device && !getBoxCSS(loadMoreStyle?.normal?.radius?.desktop)) ? loadMoreStyle?.radius : loadMoreStyle?.[state]?.radius?.[device]} onChange={val => ('normal' === state && 'desktop' === device ? setAttributes({ loadMoreStyle: { ...loadMoreStyle, radius: { top: '', right: '', bottom: '', left: '' }, normal: { ...loadMoreStyle?.normal, radius: { ...loadMoreStyle?.normal?.radius, desktop: val } } } }) : setStyle(state, { ...loadMoreStyle?.[state], radius: { ...loadMoreStyle?.[state]?.radius, [device]: val } }))} />
	</PanelBody>;
};
export default LoadMoreStyle;
