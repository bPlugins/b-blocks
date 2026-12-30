import { __ } from '@wordpress/i18n';
import { alignCenterIcon, alignLeftIcon, alignRightIcon } from '../../navigation/utils/icons';

export const verticalAlignments = [
    { label: __('Left', 'b-blocks'), value: 'left', icon: alignLeftIcon },
    { label: __('Center', 'b-blocks'), value: 'center', icon: alignCenterIcon },
    { label: __('Right', 'b-blocks'), value: 'right', icon: alignRightIcon }
];