import { select, dispatch } from '@wordpress/data';
const { getBlocks, getBlockAttributes } = select('core/block-editor');
const { updateBlockAttributes } = dispatch('core/block-editor');

export const calcPercentage = (child, parent) => 100 * parseFloat(child / parent);
export const getInt = str => parseInt(str.match(/\d+/g)[0]);
export const toFixed = val => parseFloat(val.toFixed(2));

export const updateChildWidth = (parentId, newDesktopWidth) => {
	getBlocks(parentId).forEach(block => {
		const clientId = block.clientId;
		const prevWidth = getBlockAttributes(clientId)?.width;

		updateBlockAttributes(clientId, { width: { ...prevWidth, desktop: newDesktopWidth } });
	});
}