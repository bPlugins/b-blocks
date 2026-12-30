import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination, EffectFade, EffectCreative } from 'swiper/modules';

import { sanitizeHTML, sanitizeURL } from '../../../../../bpl-tools/utils/common';

import { prefix } from '../../utils/data';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import 'swiper/css/effect-creative';
import oldClass from '../../../utils/oldClass';

const Slider = ({ attributes, initialSlide = 0, isBackend = false, device = 'desktop' }) => {
	const { slides = [], columns, columnGap, isLoop, isTouchMove, speed, isAutoplay, autoplayOptions = {}, effect, isPage, isPageClickable, isPageDynamic, isPrevNext, isTitle, isDesc, isBtn, linkTarget } = attributes;

	// In the editor, touch move and autoplay are off (as the panel help says), so the title, description and button can be dragged.
	// The editor shows the previewed device's columns: Swiper measures the admin window there, not the editor canvas.
	return <Swiper
		className={prefix}
		direction='horizontal'
		initialSlide={initialSlide}
		slidesPerView={isBackend ? columns?.[device] : columns?.mobile}
		breakpoints={isBackend ? undefined : { 641: { slidesPerView: columns?.tablet }, 1025: { slidesPerView: columns?.desktop } }}
		spaceBetween={columnGap}
		modules={[Autoplay, Navigation, Pagination, EffectFade, EffectCreative]}
		loop={isLoop}
		allowTouchMove={!isBackend && isTouchMove}
		grabCursor={!isBackend && isTouchMove}
		speed={speed * 1000}
		autoplay={!isBackend && isAutoplay ? { ...autoplayOptions, delay: autoplayOptions?.delay * 1000 } : false}
		effect={['fade', 'creative'].includes(effect) ? effect : 'slide'}
		fadeEffect={{ crossFade: false }}
		creativeEffect={{
			prev: {
				shadow: true,
				translate: ['-120%', 0, -500],
			},
			next: {
				shadow: true,
				translate: ['120%', 0, -500],
			}
		}}
		pagination={isPage ? {
			clickable: isPageClickable,
			dynamicBullets: isPageDynamic,
			forceClass: true
		} : false}
		navigation={isPrevNext}
		allowSlidePrev={true}
		allowSlideNext={true}
		autoHeight={false}
	>
		{slides?.map((slide, index) => {
			const { position, title, description, btnText, btnLink } = slide;

			return <SwiperSlide key={index} className={`bBlocksSliderSlide bBlocksSliderSlide-${index}${oldClass(`slide-${index}`)}`}>
				<div className={`bBlocksSliderContent bBlocksSliderContent-${position?.split(' ')?.join('-') || 'center-center'}${oldClass(`slideContent ${position?.split(' ')?.join('-') || 'center-center'}`)}`}>
					{isTitle && title && <h2 className={`bBlocksSliderTitle${oldClass('slideTitle')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(title) }} />}

					{isDesc && description && <p className={`bBlocksSliderDesc${oldClass('slideDesc')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(description) }} />}

					{isBtn && btnText && <a href={isBackend ? '#' : sanitizeURL(btnLink)} target={!isBackend && '_blank' === linkTarget ? '_blank' : undefined} rel={!isBackend && '_blank' === linkTarget ? 'noopener noreferrer' : undefined} className={`bBlocksSliderBtn${oldClass('slideBtn')}`} dangerouslySetInnerHTML={{ __html: sanitizeHTML(btnText) }} />}
				</div>
			</SwiperSlide>
		})}
	</Swiper>
}
export default Slider;