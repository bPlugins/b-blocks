import { __ } from '@wordpress/i18n';
import { customizeIcon, iconLibraryIcon, layoutIcon } from '../utils/icons';


export const cardOptions = [
    { icon: customizeIcon, title: __('Customize', 'b-blocks'), description: __('Customize every block as per your design requirement. All blocks have their settings.', 'b-blocks') },
  { icon: layoutIcon, title: __('Layouts', 'b-blocks'), description: __('Some of the blocks have layouts/themes. It provides the custom pre-designed structure of the block.', 'b-blocks') },
  { icon: iconLibraryIcon, title: __('Icon Library', 'b-blocks'), description: __('Include custom icon library. Implements in which blocks are needed.', 'b-blocks') }
];