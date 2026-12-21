import { registerBlockType } from '@wordpress/blocks';

import './editor.scss';
import metadata from './block.json';
import Edit from './Components/Backend/Edit';
import { isBlockEnabled } from '../utils/functions';
import { facebookPageIcon } from '../utils/blocksIcon';

isBlockEnabled(metadata.name) && registerBlockType(metadata, {
	icon: facebookPageIcon,
	// New blocks start without a page (old ones keep the default they were saved with).
	variations: [{ name: 'default', title: metadata.title, isDefault: true, scope: ['inserter'], attributes: { facebook: { ...metadata.attributes.facebook.default, link: '' } } }],
	edit: Edit
});