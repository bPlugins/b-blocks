import { __ } from '@wordpress/i18n';

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') }
];

export const justifyContent = [
	{ label: __('Start', 'b-blocks'), value: "start" },
	{ label: __('End', 'b-blocks'), value: "end" },
	{ label: __('Center', 'b-blocks'), value: "center" },
	{ label: __('Space Between', 'b-blocks'), value: "space-between" },
	{ label: __('Space Around', 'b-blocks'), value: "space-around" },
	{ label: __('Space Evenly', 'b-blocks'), value: "space-evenly" }
];
