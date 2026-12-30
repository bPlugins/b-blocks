import { __ } from '@wordpress/i18n';

import { alignBaselineIcon, alignCenterIcon, alignEndIcon, alignStartIcon, alignStretchIcon, justifyCenterIcon, justifyEndIcon, justifySpaceAroundIcon, justifySpaceBetweenIcon, justifySpaceEvenlyIcon, justifyStartIcon, noWrapIcon, wrapIcon, wrapReverseIcon } from './icons';

export const heights = [
	{ value: 'initial', label: __('Auto', 'b-blocks') },
	{ value: 1, label: __('Full', 'b-blocks') }
];

export const shapedOptions = [
	{ value: 'none', label: __('None', 'b-blocks') },
	{ value: 'ocean-wave', label: __('Ocean Wave', 'b-blocks') },
	{ value: 'asymmetric-triangle', label: __('Asymmetric Triangle [Left]', 'b-blocks') },
	{ value: 'abstract-paintbrush', label: __('Abstract Paintbrush', 'b-blocks') },
	{ value: 'asymmetric-curve', label: __('Asymmetric Curve (Inverted)', 'b-blocks') },
];

export const verticalAlignOptions = [
	{ value: 'start', label: __('Top', 'b-blocks') },
	{ value: 'center', label: __('Center', 'b-blocks') },
	{ value: 'end', label: __('Bottom', 'b-blocks') }
];

export const horizontalAlignOptions = [
	{ value: 'flex-start', label: __('Left', 'b-blocks') },
	{ value: 'center', label: __('Center', 'b-blocks') },
	{ value: 'flex-end', label: __('Right', 'b-blocks') }
];

// Items Layout: the blocks inside the container. An empty value keeps what the larger screen has (desktop: the
// container as it always was).
export const itemsDirectionOptions = [
	{ value: 'row', label: __('Row', 'b-blocks'), icon: 'arrow-right-alt' },
	{ value: 'column', label: __('Column', 'b-blocks'), icon: 'arrow-down-alt' },
	{ value: 'row-reverse', label: __('Row reverse', 'b-blocks'), icon: 'arrow-left-alt' },
	{ value: 'column-reverse', label: __('Column reverse', 'b-blocks'), icon: 'arrow-up-alt' }
];

// Click the selected one again to go back to the default.
export const itemsJustifyOptions = [
	{ value: 'flex-start', label: __('Start', 'b-blocks'), icon: justifyStartIcon },
	{ value: 'center', label: __('Center', 'b-blocks'), icon: justifyCenterIcon },
	{ value: 'flex-end', label: __('End', 'b-blocks'), icon: justifyEndIcon },
	{ value: 'space-between', label: __('Space between', 'b-blocks'), icon: justifySpaceBetweenIcon },
	{ value: 'space-around', label: __('Space around', 'b-blocks'), icon: justifySpaceAroundIcon },
	{ value: 'space-evenly', label: __('Space evenly', 'b-blocks'), icon: justifySpaceEvenlyIcon }
];

export const itemsAlignOptions = [
	{ value: 'flex-start', label: __('Start', 'b-blocks'), icon: alignStartIcon },
	{ value: 'center', label: __('Center', 'b-blocks'), icon: alignCenterIcon },
	{ value: 'flex-end', label: __('End', 'b-blocks'), icon: alignEndIcon },
	{ value: 'stretch', label: __('Stretch', 'b-blocks'), icon: alignStretchIcon },
	{ value: 'baseline', label: __('Baseline', 'b-blocks'), icon: alignBaselineIcon }
];

export const itemsWrapOptions = [
	{ value: 'nowrap', label: __('No wrap', 'b-blocks'), icon: noWrapIcon },
	{ value: 'wrap', label: __('Wrap', 'b-blocks'), icon: wrapIcon },
	{ value: 'wrap-reverse', label: __('Wrap reverse', 'b-blocks'), icon: wrapReverseIcon }
];

export const shapeTabs = [
	{ name: 'top', title: __('Top', 'b-blocks') },
	{ name: 'bottom', title: __('Bottom', 'b-blocks') }
];

export const enabledAdvOptions = {
	dimension: ['padding', 'margin', 'width', 'minWidth', 'maxWidth','minHeight','height'],
	background: ['normal', 'hover', 'overlay'],
	borderShadow: ['normal', 'hover', 'border', 'shadow'],
	animation: true,
	visibility: ['zIndex', 'overflow'],
	responsive: true,
	css: true
}