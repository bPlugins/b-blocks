import { useEffect, useRef } from 'react';
import { useRegistry, useSelect } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { synchronizeBlocksWithTemplate } from '@wordpress/blocks';

/**
 * Puts a block's starting inner blocks in, as the `template` prop of InnerBlocks / useInnerBlocksProps did.
 * WordPress 7.2 deprecates that prop in favour of a `template` in the block type, which WordPress 6.7–7.1 do not
 * read and which cannot depend on attributes (Row columns, Data Table rows). Same rule as core: the template
 * goes in while the block has no inner blocks (or always, with templateLock 'all' / 'contentOnly'), and a
 * template that was already put in is not put in again.
 */
const useInnerTemplate = (clientId, template, templateLock = false) => {
	const registry = useRegistry();
	const applied = useRef(null);
	const count = useSelect(select => select(blockEditorStore).getBlockCount(clientId), [clientId]);
	const key = JSON.stringify(template || []);
	const locked = 'all' === templateLock || 'contentOnly' === templateLock;

	useEffect(() => {
		if (!template?.length || (count > 0 && !locked) || applied.current === key) {
			return;
		}
		applied.current = key;

		const current = registry.select(blockEditorStore).getBlocks(clientId);
		const next = synchronizeBlocksWithTemplate(current, template);
		const names = blocks => JSON.stringify(blocks.map(block => [block.name, block.innerBlocks?.length]));
		if (current.length && names(current) === names(next)) {
			return;
		}

		const { replaceInnerBlocks, __unstableMarkNextChangeAsNotPersistent } = registry.dispatch(blockEditorStore);
		__unstableMarkNextChangeAsNotPersistent();
		replaceInnerBlocks(clientId, next, false);
	}, [clientId, count, key, locked]);
};

export default useInnerTemplate;
