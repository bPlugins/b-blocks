import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';

import './editor.scss';
import metadata from './block.json';
import Edit from './Components/Backend/Edit';
import { navigationIcon } from '../utils/blocksIcon';
import { isBlockEnabled } from '../utils/functions';

isBlockEnabled(metadata.name) && registerBlockType(metadata, {
	icon: navigationIcon,
	// This block holds WordPress's Navigation block, which WordPress does not load on the Widgets screen or in the Customizer.
	supports: { ...metadata.supports, inserter: !['widgets', 'customize'].includes(window.pagenow) },
	edit: Edit,
	save: () => <InnerBlocks.Content />,
});