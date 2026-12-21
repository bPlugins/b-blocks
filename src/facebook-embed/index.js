import { registerBlockType } from '@wordpress/blocks';

import metadata from './block.json';
import Edit from './Components/Backend/Edit';
import { isBlockEnabled } from '../utils/functions';
import { facebookEmbedIcon } from '../utils/blocksIcon';

isBlockEnabled(metadata.name) && registerBlockType(metadata, {
	icon: facebookEmbedIcon,
	// New blocks start without a post or video (old ones keep the default they were saved with).
	variations: [{ name: 'default', title: metadata.title, isDefault: true, scope: ['inserter'], attributes: { facebook: { ...metadata.attributes.facebook.default, url: { post: '', video: '' } } } }],
	edit: Edit
});