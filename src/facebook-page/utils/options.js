import { __ } from '@wordpress/i18n';
import { alignCenterIcon, alignLeftIcon, alignRightIcon } from '../../facebook-embed/utils/icons';

export const generalStyleTabs = [
	{ name: 'general', title: __('General', 'b-blocks') },
	{ name: 'advanced', title: __('Advanced', 'b-blocks') }
];

export const pageAlignOptions = [{ label: __('Left', 'b-blocks'), value: "left", icon: alignLeftIcon }, { label: __('Center', 'b-blocks'), value: "center", icon: alignCenterIcon }, { label: __('Right', 'b-blocks'), value: "right", icon: alignRightIcon }]