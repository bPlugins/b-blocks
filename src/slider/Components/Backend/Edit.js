import { useState, useEffect, useRef } from 'react';
import { withSelect } from '@wordpress/data';
import { useBlockProps } from '@wordpress/block-editor';
import { produce } from 'immer';
const $ = jQuery;

import Settings from './Settings/Settings';
import Slider from '../Common/Slider';
import Style from '../Common/Style';
import { prefix, defaultChildPositions } from '../../utils/data';

const Edit = props => {
	const { attributes, setAttributes, clientId, isEditorSidebarOpened, device } = props;
	const { slides = [], columns, columnGap, isLoop, speed, effect, isPage, isPageClickable, isPageDynamic, isPrevNext, isTitle, isDesc, isBtn } = attributes;

	const [activeIndex, setActiveIndex] = useState(0);
	const [rendered, setRendered] = useState(true);
	const blockRef = useRef();

	const id = `block-${clientId}`;

	useEffect(() => {
		setRendered(!rendered);
	}, [slides, columns, columnGap, isLoop, speed, effect, isPage, isPageClickable, isPageDynamic, isPrevNext, isTitle, isDesc, isBtn, isEditorSidebarOpened]);

	// Drag the title, description and button to place them. The slider is rebuilt on every render, so this runs after each one.
	// It looks inside the block's own element: the editor canvas is an iframe, which the admin page's `document` can't see.
	useEffect(() => {
		slides.forEach((_, index) => {
			const contentEl = blockRef.current?.querySelector(`.${prefix} .bBlocksSliderSlide-${index}:not(.swiper-slide-duplicate) .bBlocksSliderContent`);

			[...(contentEl?.children || [])].forEach((childEl, i) => {
				$(childEl).draggable({
					containment: 'parent',
					cursor: 'move',

					stop(_e, ui) {
						const { top: topP, left: leftP } = ui.position;
						const { clientWidth, clientHeight } = childEl;
						const { clientWidth: parentWidth, clientHeight: parentHeight } = contentEl;

						const top = (topP / parentHeight) * 100;
						const left = (leftP / parentWidth) * 100;

						// Adjust calculation for the right and bottom positions
						const right = ((parentWidth - (leftP + clientWidth)) / parentWidth) * 100;
						const bottom = ((parentHeight - (topP + clientHeight)) / parentHeight) * 100;

						setAttributes({
							slides: produce(slides, draft => {
								// A slide saved without positions starts from the default ones.
								draft[index].childPositions = draft[index].childPositions || [...defaultChildPositions];
								draft[index].childPositions[i] = { top, right, bottom, left };
							})
						});
						setActiveIndex(index);
					}
				});
			});
		});
	});

	const SliderEl = () => <Slider attributes={attributes} initialSlide={activeIndex} isBackend={true} device={device} />

	return <>
		<Settings attributes={attributes} setAttributes={setAttributes} clientId={clientId} activeIndex={activeIndex} setActiveIndex={setActiveIndex} />

		<div {...useBlockProps({ ref: blockRef })}>
			<Style attributes={attributes} id={id} />

			<SliderEl />
		</div>
	</>;
};
export default withSelect((select) => {
	return {
		isEditorSidebarOpened: !!select('core/edit-post')?.isEditorSidebarOpened?.(),
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop'
	};
})(Edit);
