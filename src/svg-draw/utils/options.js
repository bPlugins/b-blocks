import { __ } from '@wordpress/i18n';

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') },
	{ name: 'advanced', title: __('Advanced', 'b-blocks') }
];
export const normalHoverTabs = [
	{ name: 'normal', title: __('Normal', 'b-blocks') },
	{ name: 'hover', title: __('Hover', 'b-blocks') },
];

export const easingOptions = [
	{ label: 'Linear', value: 'linear' },
	{ label: 'EaseInOutElastic', value: 'easeInOutElastic' },
	{ label: 'EaseInQuad', value: 'easeInQuad' }
];