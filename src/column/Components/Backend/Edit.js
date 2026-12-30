import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { ResizableBox } from '@wordpress/components';
import { compose } from '@wordpress/compose';
import { dispatch, withDispatch, withSelect } from '@wordpress/data';
import { useEffect, useRef, useState } from 'react';
const { replaceInnerBlocks } = dispatch('core/block-editor');

import { tabController } from '../../../../../bpl-tools/utils/functions';

import {
	// rowPrefix,
	colPrefix
} from '../../../row/utils/data';
import { calcPercentage, getInt, toFixed } from '../../../row/utils/functions';
import { style } from '../Common/Style';
import Settings from './Settings/Settings';

const MINWIDTH = 5;

const Edit = props => {
	const { attributes, context, setAttributes, clientId, isSelected, toggleSelection, parentBlockId, rowWidth, parentInnerBlocks, currentIndex, innerBlocks, prevWidth, nextClientId, nextWidth, updateAttributes } = props;
	const { width } = attributes;
	const columns = context['b-blocks/rowColumns'];
	const columnGap = context['b-blocks/rowColumnGap'];

	const containerRef = useRef(null);

	const container = containerRef?.current;
	const doc = container?.ownerDocument || document;


	useEffect(() => tabController(), [isSelected]);
	const [isResizing, setIsResizing] = useState(false);

	const colWidthHold = useRef(width);
	const nextColWidthHold = useRef(nextWidth);
	const prevColWidthHold = useRef(prevWidth);

	const id = `block-${clientId}`;
	const columnEl = doc?.querySelector(`#block-${clientId}`);
	const nextColumnEl = doc?.querySelector(`#block-${nextClientId}`);

	// Initial things
	useEffect(() => {
		colWidthHold.current = { ...width }
		nextColWidthHold.current = { ...nextWidth }
		prevColWidthHold.current = { ...prevWidth }

	}, [isSelected, columnEl, rowWidth]);


	// On Resize start get the column width
	// On Resize start get the next column width
	const onResizeStartEvent = () => {
		toggleSelection(false);

		setIsResizing(true);
	}

	// Calculate difference(%) in onResize
	// If col and nextCol width is equal and more then MINWIDTH, then set current and next width in placeholder
	const onResize = (event, direction, elt, delta) => {
		const difference = calcPercentage(delta.width, rowWidth);
		const calWidth = colWidthHold.current.desktop + difference;

		let nextBlockWidth = 0;
		// If direction right then update next and current column
		if (nextColumnEl && nextClientId !== null) {
			nextBlockWidth = parseFloat(nextColWidthHold.current.desktop) - difference;


			if (nextBlockWidth >= MINWIDTH && calWidth >= MINWIDTH) {
				nextBlockWidth = Math.abs(nextBlockWidth);
				updateAttributes(nextClientId, { width: { ...nextWidth, desktop: nextBlockWidth } });
				// nextColWidthHold.current = { ...nextWidth, desktop: nextBlockWidth }
			}
		}

		if (nextBlockWidth >= MINWIDTH && calWidth >= MINWIDTH) {
			setAttributes({ width: { ...width, desktop: calWidth } });
		}
	}

	// Set current and next column width from placeholder in onResizeStop
	const onResizeStop = () => {
		toggleSelection(true);
		setIsResizing(false);
		colWidthHold.current = { ...width }
		nextColWidthHold.current = { ...nextWidth }
	}

	// Update columns width base on add or remove
	const updateColumns = type => {
		const newColumns = type === 'add' ? columns + 1 : columns - 1;
		const columnFixedWidth = 100 / newColumns;
		const equalWidth = { ...width, desktop: columnFixedWidth };

		let newInnerBlocks = [...parentInnerBlocks];
		if (type === 'delete') {
			newInnerBlocks.splice(currentIndex, 1);
		} else {
			newInnerBlocks.splice(currentIndex + 1, 0, createBlock('b-blocks/column', { width: equalWidth }));
		}

		replaceInnerBlocks(parentBlockId, newInnerBlocks);
	}

	// Update column width on width change form sidebar
	const updateColumnWidth = (device, val) => {
		if ('desktop' !== device) {
			setAttributes({ width: { ...width, [device]: val } });
			return;
		}
		if (val < MINWIDTH) {
			return;
		}

		const difference = val - width.desktop;

		let nextBlockWidth = {};
		if (nextColumnEl && nextClientId !== null) {
			nextBlockWidth = { ...nextWidth };
			nextBlockWidth.desktop = parseFloat(nextBlockWidth.desktop) - difference;

			if (nextBlockWidth.desktop >= MINWIDTH && val >= MINWIDTH) {
				updateAttributes(nextClientId, { width: { ...nextBlockWidth } });
				nextColWidthHold.current = { ...nextBlockWidth };
			}
		}

		if (nextBlockWidth.desktop >= MINWIDTH && val >= MINWIDTH) {
			const newWidth = Math.abs(val);

			setAttributes({ width: { ...width, desktop: newWidth } });
			colWidthHold.current = { ...colWidthHold.current, desktop: newWidth };
		}
	}

	return <>
		<Settings {...props} {...{ attributes, setAttributes, nextClientId, columns, updateColumns, updateColumnWidth, MINWIDTH }} />

		<div {...useBlockProps({ ref: containerRef })}>
			<style dangerouslySetInnerHTML={{ __html: style(attributes, id, columns, columnGap, true) }} />

			<ResizableBox
				className={isResizing ? `${colPrefix}Resizing` : ''}
				enable={{
					top: false,
					right: nextClientId ? true : false,
					bottom: false,
					left: false,
					topRight: false,
					bottomRight: false,
					bottomLeft: false,
					topLeft: false,
				}}
				onResize={(event, direction, elt, delta) => onResize(event, direction, elt, delta)}
				onResizeStop={(event, direction, elt, delta) => onResizeStop(event, direction, elt, delta)}
				onResizeStart={(event, direction, elt) => onResizeStartEvent(event, direction, elt)}
				size={{ width: 'auto', height: '100%' }}
				minWidth={(rowWidth / MINWIDTH) - getInt(columnGap || '0px')}
			>
				<div className={colPrefix} style={innerBlocks?.length === 0 ? { padding: '10px', background: '#fff' } : {}}>
					<InnerBlocks renderAppender={() => !innerBlocks?.length ? <InnerBlocks.ButtonBlockAppender className='columnEmpty' /> : <InnerBlocks.DefaultBlockAppender />} />
				</div>
			</ResizableBox>

			<span className='widthPlaceholder'>{isSelected && toFixed(width?.desktop)}</span>
		</div>
	</>;
};
export default compose(
	withSelect((select, props) => {
		const { clientId } = props;
		const { getBlocks, getBlockParents, getBlockIndex, getBlockAttributes, getPreviousBlockClientId, getNextBlockClientId } = select('core/block-editor');

		const iframeEl = document.querySelector('iframe[name="editor-canvas"]');
		const currentDoc = iframeEl ? iframeEl?.contentDocument : document;

		const parentBlockId = getBlockParents(clientId)[0];
		const parentBlockEl = currentDoc?.querySelector(`#block-${parentBlockId}`);
		const parentWidth = parentBlockEl ? "100%" : '0px';

		const nextClientId = getNextBlockClientId(clientId);
		const prevClientId = getPreviousBlockClientId(clientId);

		return {
			parentBlockId,
			rowWidth: getInt(parentWidth),
			parentInnerBlocks: getBlocks(parentBlockId),
			currentIndex: getBlockIndex(clientId, parentBlockId),
			innerBlocks: getBlocks(clientId),
			nextClientId,
			nextWidth: getBlockAttributes(nextClientId)?.width,
			prevClientId,
			prevWidth: getBlockAttributes(prevClientId)?.width
		};
	}),

	withDispatch((dispatch) => {
		return {
			updateAttributes: (id, args) => dispatch('core/block-editor').updateBlockAttributes(id, args)
		}
	})
)(Edit);