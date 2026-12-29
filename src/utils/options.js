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
export const fontSizes = [
	{ name: 'Small', slug: 'small', size: 13 },
	{ name: 'Normal', slug: 'normal', size: 16 },
	{ name: 'Medium', slug: 'medium', size: 20 },
	{ name: 'Large', slug: 'large', size: 36 },
	{ name: 'Huge', slug: 'huge', size: 48 }
];

export const colors = [
	{ name: 'Black', color: '#000' },
	{ name: 'White', color: '#fff' },
	{ name: 'Primary', color: '#146EF5' },
	{ name: 'Secondary', color: '#FF7A00' }
];

export const aligns = [
	{ label: 'Left', value: 'left', icon: 'editor-alignleft' },
	{ label: 'Center', value: 'center', icon: 'editor-aligncenter' },
	{ label: 'Right', value: 'right', icon: 'editor-alignright' },
	{ label: 'Justify', value: 'justify', icon: 'editor-justify' }
];

export const postsOrdersBy = [
	{ label: 'Author', value: 'author' },
	{ label: 'Title', value: 'title' },
	{ label: 'Date', value: 'date' },
	{ label: 'Last Modified', value: 'modified' }
];

export const postsOrders = [
	{ label: 'Ascending', value: 'asc' },
	{ label: 'Descending', value: 'desc' }
];

export const normalHoverTabs = [
	{ name: 'normal', title: __('Normal', 'b-blocks') },
	{ name: 'hover', title: __('Hover', 'b-blocks') }
];

export const flexPos = [
	{ label: 'Start', value: 'flex-start' },
	{ label: 'End', value: 'flex-end' },
	{ label: 'Center', value: 'center' },
	{ label: 'Space Around', value: 'space-around' },
	{ label: 'Space Between', value: 'space-between' },
	{ label: 'Space Evenly', value: 'space-evenly' }
];