import { __ } from '@wordpress/i18n';

import { verticalLineIcon, horizontalLineIcon } from './icons';

export const layoutOpt = [
	{ label: __('Default', 'b-blocks'), value: 'default' },
	{ label: __('Slider', 'b-blocks'), value: 'slider' },
	{ label: __('Masonry', 'b-blocks'), value: 'masonry' },
]

export const themeOpt = [
	{ label: __('Default', 'b-blocks'), value: 'default' },
	{ label: __('Theme-1', 'b-blocks'), value: 'theme_1' },
	{ label: __('Theme-2', 'b-blocks'), value: 'theme_2' },
	{ label: __('Theme-3', 'b-blocks'), value: 'theme_3' },
	{ label: __('Theme-4', 'b-blocks'), value: 'theme_4' },
	{ label: __('Theme-5', 'b-blocks'), value: 'theme_5' },
	{ label: __('Theme-6', 'b-blocks'), value: 'theme_6' }
];

export const layouts = [
	{ label: __('Vertical', 'b-blocks'), value: 'vertical', icon: verticalLineIcon },
	{ label: __('Horizontal', 'b-blocks'), value: 'horizontal', icon: horizontalLineIcon }
];

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') }
];


export const newItem = {
	img: {
		url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23e4e9f0'/%3E%3Ccircle cx='200' cy='158' r='74' fill='%23a3afbf'/%3E%3Cpath d='M52 400c0-88 66-148 148-148s148 60 148 148z' fill='%23a3afbf'/%3E%3C/svg%3E"
	},
	name: "John Doe",
	deg: "Developer",
	reviewText: "It is a long-established fact that a reader will be distracted by the readable content of a page when looking at its layout",
	rating: 4
}