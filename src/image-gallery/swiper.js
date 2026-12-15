import Swiper from 'swiper';
import { Autoplay } from 'swiper/modules';

import 'swiper/css';

// Swiper 11 for the Carousel and Slider layouts, read by useSwiper.js as window.bBlocksIgSwiper.
// Page: a chunk of view.js (build/image-gallery/swiper-lazy.js and .css), loaded by useSwiper only for a gallery with one
// of these layouts. Editor: imported by index.js (the editor bundle already holds Swiper 11 for other blocks).
window.bBlocksIgSwiper = { Swiper, Autoplay };
