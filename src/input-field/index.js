import { registerBlockType } from '@wordpress/blocks';

import './editor.scss';
import metadata from './block.json';
import Edit from './Components/Backend/Edit';
import { variations } from './utils/variations';
import { inputFieldIcon } from '../utils/blocksIcon';

registerBlockType(metadata, {
	icon: inputFieldIcon,
	edit: Edit,
	variations
});