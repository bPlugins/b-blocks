import { __ } from '@wordpress/i18n';

export const xPositions = [
	{ label: __('Left', 'b-blocks'), value: 'left' },
	{ label: __('Right', 'b-blocks'), value: 'right' },
];

export const buttonTypes = [
	{ label: __('Flat', 'b-blocks'), value: 'flat', icon: 'Flat' },
	{ label: __('3D', 'b-blocks'), value: '3d', icon: '3D' }
];

export const buttonSizes = [
	{ label: __('Small', 'b-blocks'), value: 'small' },
	{ label: __('Medium', 'b-blocks'), value: 'medium' },
	{ label: __('Large', 'b-blocks'), value: 'large' },
	{ label: __('X Large', 'b-blocks'), value: 'x-large' },
];

export const animationTypes = [
	{ label: __('None', 'b-blocks'), value: '' },
	{ label: __('Fade', 'b-blocks'), value: 'fade' },
	{ label: __('Fade Up', 'b-blocks'), value: 'fade-up' },
	{ label: __('Fade Down', 'b-blocks'), value: 'fade-down' },
	{ label: __('Fade Left', 'b-blocks'), value: 'fade-left' },
	{ label: __('Fade Right', 'b-blocks'), value: 'fade-right' },
	{ label: __('Flip Up', 'b-blocks'), value: 'flip-up' },
	{ label: __('Flip Down', 'b-blocks'), value: 'flip-down' },
	{ label: __('Flip Left', 'b-blocks'), value: 'flip-left' },
	{ label: __('Flip Right', 'b-blocks'), value: 'flip-right' },
	{ label: __('Zoom In', 'b-blocks'), value: 'zoom-in' },
	{ label: __('Zoom In Up', 'b-blocks'), value: 'zoom-in-up' },
	{ label: __('Zoom In Down', 'b-blocks'), value: 'zoom-in-down' },
	{ label: __('Zoom In Left', 'b-blocks'), value: 'zoom-in-left' },
	{ label: __('Zoom In Right', 'b-blocks'), value: 'zoom-in-right' }
];

export const tabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'popup', title: __('Popup', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') }
];