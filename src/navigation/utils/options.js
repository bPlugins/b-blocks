import { __ } from '@wordpress/i18n';
import { alignCenterIcon, alignJustifyIcon, alignLeftIcon, alignRightIcon } from './icons';

export const orientations = [
    { label: __('Horizontal', 'b-blocks'), value: 'is-horizontal' },
    { label: __('Vertical', 'b-blocks'), value: 'is-vertical' },
];

export const alignments = [
    { label: __('Left', 'b-blocks'), value: 'left', icon: alignLeftIcon },
    { label: __('Center', 'b-blocks'), value: 'center', icon: alignCenterIcon },
    { label: __('Right', 'b-blocks'), value: 'right', icon: alignRightIcon },
    { label: __('Justify', 'b-blocks'), value: 'justify', icon: alignJustifyIcon }
];

export const verticalAlignments = [
    { label: __('Left', 'b-blocks'), value: 'left', icon: alignLeftIcon },
    { label: __('Center', 'b-blocks'), value: 'center', icon: alignCenterIcon },
    { label: __('Right', 'b-blocks'), value: 'right', icon: alignRightIcon }
];

export const buttonTypes = [
    { label: __('Text', 'b-blocks'), value: 'text', icon: __('Text', 'b-blocks') },
    { label: __('Icon', 'b-blocks'), value: 'icon', icon: __('Icon', 'b-blocks') }
];

export const displayMenuTypes = [
    { value: 'never', label: __('OFF', 'b-blocks'), icon: __('OFF', 'b-blocks') },
    { value: 'mobile', label: __('MOBILE', 'b-blocks'), icon: __('MOBILE', 'b-blocks') },
    { value: 'always', label: __('ALWAYS', 'b-blocks'), icon: __('ALWAYS', 'b-blocks') }
];