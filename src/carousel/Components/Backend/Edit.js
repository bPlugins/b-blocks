import { __ } from '@wordpress/i18n';
import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';

import Settings from './Settings/Settings';
import Style from '../Common/Style';
import { Button } from '@wordpress/components';
import { updateAttributes } from '../../../../../bpl-tools/utils/functions';
import { getVerticalSlidesHeight } from '../../utils/functions';
import { useSelect, withSelect, useDispatch } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';
import { A11y, Autoplay, Navigation, Pagination } from 'swiper/modules';
import { useEffect, useLayoutEffect, useRef } from 'react';
import Swiper from 'swiper';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import useInnerTemplate from '../../../utils/useInnerTemplate';

const Edit = props => {
	const { attributes, setAttributes, clientId, device } = props;
	const { navigation, layout, options, autoplay, pagination, styles } = attributes;

	const isVertical = 'vertical' === layout?.direction;

	const customHeight = styles?.container?.desktop?.height;

	const activeDevice = ['desktop', 'tablet', 'mobile'].includes(device) ? device : 'desktop';
	const slideView = layout?.slideView?.[activeDevice] ?? layout?.slideView?.desktop ?? 1;
	const space = layout?.space?.[activeDevice] ?? layout?.space?.desktop ?? 0;
	const swiperElRef = useRef(null);
	const swiperInstanceRef = useRef(null)
	const swiperWrapperRef = useRef(null)

	const CHILD_TAB_BLOCK = 'b-blocks/carousel-slide';

	const TEMPLATE = [
		[CHILD_TAB_BLOCK, {}],
		[CHILD_TAB_BLOCK, {}],
		[CHILD_TAB_BLOCK, {}],
	];

	useInnerTemplate(clientId, TEMPLATE);

	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'swiper-wrapper' },
		{
			templateLock: false,
			renderAppender: false,
		}
	);

	const { insertBlock, selectBlock } = useDispatch('core/block-editor');

	const innerBlockCount = useSelect((select) => {
		return select('core/block-editor').getBlockOrder(clientId)?.length || 0;
	}, [clientId]);

	const addSlide = () => {
		const newSlide = createBlock(CHILD_TAB_BLOCK, { className: 'swiper-slide' });

		insertBlock(newSlide, innerBlockCount, clientId);

		selectBlock(clientId);
	};
	useLayoutEffect(() => {
		const el = swiperElRef.current;
		const blockWrapper = swiperWrapperRef.current;
		if (!el || !blockWrapper) return;

		const wrapper = el.querySelector('.swiper-wrapper');
		const slides = wrapper?.querySelectorAll('.swiper-slide');

		if (!wrapper || !slides || slides.length === 0) return;

		// destroy previous
		if (swiperInstanceRef.current) {
			swiperInstanceRef.current.destroy(true, true);
			swiperInstanceRef.current = null;
		}

		if (isVertical && !customHeight) {
			const height = getVerticalSlidesHeight(el, slideView, space);
			el.style.height = height ? `${height}px` : '';
		} else {
			el.style.height = '';
		}

		swiperInstanceRef.current = new Swiper(el, {
			modules: [A11y, Autoplay, Navigation, Pagination],
			a11y: {
				prevSlideMessage: __('Previous slide', 'b-blocks'),
				nextSlideMessage: __('Next slide', 'b-blocks'),
				firstSlideMessage: __('This is the first slide', 'b-blocks'),
				lastSlideMessage: __('This is the last slide', 'b-blocks'),
				/* translators: {{index}} is replaced by the number of the slide: keep it as it is */
				paginationBulletMessage: __('Go to slide {{index}}', 'b-blocks')
			},

			slidesPerView: isVertical ? 'auto' : slideView,
			spaceBetween: space,

			loop: false,
			speed: options.speed * 1000,
			autoHeight: isVertical ? false : options.autoHeight,
			direction: isVertical ? 'vertical' : 'horizontal',
			autoplay: false,
			navigation: {
				nextEl: blockWrapper.querySelector('.swiper-button-next'),
				prevEl: blockWrapper.querySelector('.swiper-button-prev'),
			},

			pagination: pagination.pagination ? {
				el: blockWrapper.querySelector('.swiper-pagination'),
				clickable: pagination.clickable,
				dynamicBullets: pagination.dynamicPagination,


			} : false,

			scrollbar: {
				el: el.querySelector('.swiper-scrollbar'),
				draggable: false,
			},

			allowTouchMove: false,
			simulateTouch: false,
			preventClicks: true,
			preventClicksPropagation: false,
			touchStartPreventDefault: false,
			touchStartForcePreventDefault: false,

			// observer: true,
			// observeParents: true,
		});

		swiperInstanceRef.current.navigation?.init();
		swiperInstanceRef.current.navigation?.update();

		return () => {
			if (swiperInstanceRef.current) {
				swiperInstanceRef.current.destroy(true, true);
				swiperInstanceRef.current = null;
			}
		};
	}, [clientId, innerBlockCount, slideView, space, JSON.stringify(options), JSON.stringify(autoplay), JSON.stringify(pagination), isVertical, customHeight, layout?.direction, layout?.slideView[device], swiperInstanceRef?.current]);

	// Only once: writing it on every load marked the post as changed.
	useEffect(() => {
		!attributes.clientId && setAttributes({ clientId })
	}, [])

	const updateObj = updateAttributes(attributes, setAttributes);

	const style = {
		'--swiper-wrapper-transition-timing-function': autoplay?.easing,
	};

	return <>
		<Settings {...{ attributes, setAttributes, updateObj, device }} />

		<div {...useBlockProps()}>
			<Style attributes={attributes} id={`block-${clientId}`} isBackend={true} />
			<div className="swiper-editor__controls" style={{ marginBottom: 10 }}>
				<Button variant="primary" onClick={addSlide}>
					{__('+ Add Slide', 'b-blocks')}
				</Button>
			</div>
			<div className='bBlock-carousel-main-wrapper'>
				<div>
					<div className='bBlocks-carousel-wrapper' style={style} ref={swiperWrapperRef}>
						<div className="swiper" ref={swiperElRef}>
							<div {...innerBlocksProps} />
						</div>
						{navigation.navigation && <><div className="swiper-button-prev" dangerouslySetInnerHTML={{ __html: sanitizeHtml( navigation.prevIcon.library ) }} />
							<div className="swiper-button-next" dangerouslySetInnerHTML={{ __html: sanitizeHtml( navigation.nextIcon.library ) }} /></>}
						{pagination.pagination && <div className="swiper-pagination swiper-pagination-horizontal" />}
					</div>
				</div>
			</div>
		</div>
	</>;
}
export default withSelect((select, { clientId }) => {
	const { getBlocks } = select('core/block-editor');

	return {
		innerBlocks: getBlocks(clientId),
		device: select('core/editor')?.getDeviceType?.()?.toLowerCase() || 'desktop'
	}
})(Edit);