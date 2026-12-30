import { registerBlockType } from '@wordpress/blocks';

import './editor.scss';
import metadata from './block.json';
import Edit from './Components/Backend/Edit';
import { carouselBlockIcon } from '../utils/blocksIcon';
import { InnerBlocks } from '@wordpress/block-editor';
import { isBlockEnabled } from '../utils/functions';

isBlockEnabled(metadata.name) && registerBlockType(metadata, {
	icon: carouselBlockIcon,
	edit: Edit,
	save: InnerBlocks.Content
});