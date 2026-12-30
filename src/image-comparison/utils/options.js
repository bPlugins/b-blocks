import { __ } from '@wordpress/i18n';

export const beforeAfterImgTab = [
	{ name: 'before-img', title: __('Before Img', 'b-blocks') },
	{ name: 'after-img', title: __('After Img', 'b-blocks') }
];

export const orientationOptions = [{ label: __('Horizontal', 'b-blocks'), value: 'horizontal', icon: 'image-flip-horizontal' }, { label: __('Vertical', 'b-blocks'), value: 'vertical', icon: 'image-flip-vertical' }];

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'style', title: __('Style', 'b-blocks') },
];