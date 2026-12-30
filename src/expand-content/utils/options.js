import { __ } from '@wordpress/i18n';

export const generalStyleTabs = [
    { name: 'general', title: __('General', 'b-blocks') },
    { name: 'style', title: __('Style', 'b-blocks') },
    { name: 'advanced', title: __('Advanced', 'b-blocks') }
];

export const buttonAlignment = [
    { label: __('Left', 'b-blocks'), value: 'left', icon: 'align-left' },
    { label: __('Center', 'b-blocks'), value: 'center', icon: 'align-center' },
    { label: __('Right', 'b-blocks'), value: 'right', icon: 'align-right' },
];