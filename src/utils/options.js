import { __ } from '@wordpress/i18n';

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') }
];
export const allTabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') },
	{ name: 'advanced', title: __('Advanced', 'b-blocks') }
];
export const aligns = [
	{ label: __('Left', 'b-blocks'), value: 'left', icon: 'editor-alignleft' },
	{ label: __('Center', 'b-blocks'), value: 'center', icon: 'editor-aligncenter' },
	{ label: __('Right', 'b-blocks'), value: 'right', icon: 'editor-alignright' },
	{ label: __('Justify', 'b-blocks'), value: 'justify', icon: 'editor-justify' }
];

export const normalHoverTabs = [
	{ name: 'normal', title: __('Normal', 'b-blocks') },
	{ name: 'hover', title: __('Hover', 'b-blocks') }
];

export const flexPos = [
	{ label: __('Start', 'b-blocks'), value: 'flex-start' },
	{ label: __('End', 'b-blocks'), value: 'flex-end' },
	{ label: __('Center', 'b-blocks'), value: 'center' },
	{ label: __('Space Around', 'b-blocks'), value: 'space-around' },
	{ label: __('Space Between', 'b-blocks'), value: 'space-between' },
	{ label: __('Space Evenly', 'b-blocks'), value: 'space-evenly' }
];