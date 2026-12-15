import { __ } from '@wordpress/i18n';

export const effects = [
	{ label: __('Slide', 'b-blocks'), value: 'slide' },
	{ label: __('Fade', 'b-blocks'), value: 'fade' },
	{ label: __('Creative', 'b-blocks'), value: 'creative' }
];

export const tabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'options', title: __('Options', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') }
]