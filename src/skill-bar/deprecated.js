import { RawHTML } from '@wordpress/element';

import metadata from './block.json';

// Until 2.2.1 the block saved its HTML in the post. All settings were in the block comment too, so any such HTML is accepted
// and dropped. Without this entry the editor shows "unexpected or invalid content" for every Skill Bar saved before.
export default [{
	apiVersion: metadata.apiVersion,
	attributes: { ...metadata.attributes, savedHTML: { type: 'string', source: 'raw' } },
	supports: metadata.supports,
	save: ({ attributes }) => <RawHTML>{attributes.savedHTML}</RawHTML>,
	migrate: ({ savedHTML: __savedHTML, ...attributes }) => attributes
}];
