export const isBlockEnabled = (name) => {
	const disabledBlocks = typeof bBlocksDisabledBlocks !== 'undefined' ? (bBlocksDisabledBlocks || []) : [];
	return !disabledBlocks.includes(name);
}