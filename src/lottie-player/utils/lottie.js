/**
 * lottie-web with the parts the block uses: the SVG and canvas renderers, the shape modifiers and the SVG effects.
 * Its expressions plugin is left out on purpose. It runs text of the animation file as code (eval), so After Effects
 * expressions in a file never run here.
 */
import animationManager from 'lottie-web/player/js/animation/AnimationManager';
import { registerRenderer } from 'lottie-web/player/js/renderers/renderersManager';
import SVGRenderer from 'lottie-web/player/js/renderers/SVGRenderer';
import CanvasRenderer from 'lottie-web/player/js/renderers/CanvasRenderer';
import { ShapeModifiers } from 'lottie-web/player/js/utils/shapes/ShapeModifiers';
import TrimModifier from 'lottie-web/player/js/utils/shapes/TrimModifier';
import PuckerAndBloatModifier from 'lottie-web/player/js/utils/shapes/PuckerAndBloatModifier';
import RepeaterModifier from 'lottie-web/player/js/utils/shapes/RepeaterModifier';
import RoundCornersModifier from 'lottie-web/player/js/utils/shapes/RoundCornersModifier';
import ZigZagModifier from 'lottie-web/player/js/utils/shapes/ZigZagModifier';
import OffsetPathModifier from 'lottie-web/player/js/utils/shapes/OffsetPathModifier';
import { setIdPrefix } from 'lottie-web/player/js/utils/common';
import { registerEffect } from 'lottie-web/player/js/elements/svgElements/SVGEffects';
import SVGTintFilter from 'lottie-web/player/js/elements/svgElements/effects/SVGTintEffect';
import SVGFillFilter from 'lottie-web/player/js/elements/svgElements/effects/SVGFillFilter';
import SVGStrokeEffect from 'lottie-web/player/js/elements/svgElements/effects/SVGStrokeEffect';
import SVGTritoneFilter from 'lottie-web/player/js/elements/svgElements/effects/SVGTritoneFilter';
import SVGProLevelsFilter from 'lottie-web/player/js/elements/svgElements/effects/SVGProLevelsFilter';
import SVGDropShadowEffect from 'lottie-web/player/js/elements/svgElements/effects/SVGDropShadowEffect';
import SVGMatte3Effect from 'lottie-web/player/js/elements/svgElements/effects/SVGMatte3Effect';
import SVGGaussianBlurEffect from 'lottie-web/player/js/elements/svgElements/effects/SVGGaussianBlurEffect';
import SVGTransformEffect from 'lottie-web/player/js/elements/svgElements/effects/SVGTransformEffect';
import { strFromU8, unzipSync } from 'fflate';

registerRenderer('svg', SVGRenderer);
registerRenderer('canvas', CanvasRenderer);

ShapeModifiers.registerModifier('tm', TrimModifier);
ShapeModifiers.registerModifier('pb', PuckerAndBloatModifier);
ShapeModifiers.registerModifier('rp', RepeaterModifier);
ShapeModifiers.registerModifier('rd', RoundCornersModifier);
ShapeModifiers.registerModifier('zz', ZigZagModifier);
ShapeModifiers.registerModifier('op', OffsetPathModifier);

registerEffect(20, SVGTintFilter, true);
registerEffect(21, SVGFillFilter, true);
registerEffect(22, SVGStrokeEffect, false);
registerEffect(23, SVGTritoneFilter, true);
registerEffect(24, SVGProLevelsFilter, true);
registerEffect(25, SVGDropShadowEffect, true);
registerEffect(28, SVGMatte3Effect, false);
registerEffect(29, SVGGaussianBlurEffect, true);
registerEffect(35, SVGTransformEffect, false);

// The ids lottie-web gives masks and gradients: another copy of the library on the page counts from 1 too.
setIdPrefix('bBlocksLottie');

const imageTypes = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };

/**
 * Loads a .json animation, or one animation of a .lottie file (a zip, version 1 or 2).
 * Gives { data, ids }: the animation and the ids of all animations in the file.
 */
export const loadFile = async (file, activeId = '') => {
	const url = new URL(file, window.location.href);
	if (!/^https?:$/.test(url.protocol)) throw new Error('Lottie file: only http and https addresses can be played.');
	const response = await fetch(url);
	if (!response.ok) throw new Error(`Lottie file: ${response.status}`);
	const bytes = new Uint8Array(await response.arrayBuffer());

	let data = null;
	let ids = [];

	// A zip starts with "PK".
	if (0x50 === bytes[0] && 0x4b === bytes[1]) {
		const files = unzipSync(bytes);
		const manifest = JSON.parse(strFromU8(files['manifest.json']));
		ids = manifest.animations.map(animation => animation.id);

		const id = [activeId, manifest.activeAnimationId, manifest.initial?.animation].find(name => name && ids.includes(name)) || ids[0];
		data = JSON.parse(strFromU8(files[`animations/${id}.json`] || files[`a/${id}.json`]));

		data.assets?.forEach(asset => {
			const image = asset.p && (files[`images/${asset.p}`] || files[`i/${asset.p}`]);
			if (image) {
				asset.p = `data:${imageTypes[asset.p.split('.').pop().toLowerCase()] || ''};base64,${window.btoa(strFromU8(image, true))}`;
				asset.e = 1;
			}
		});
	} else {
		data = JSON.parse(new TextDecoder().decode(bytes));
	}

	if (!Array.isArray(data?.layers)) throw new Error('Lottie file: no animation found.');

	// A file can name font files and stylesheets on any server. Only Google Fonts may load, and only when an
	// administrator allows them (Settings → Privacy & Data); other text uses the fonts of the page.
	const cleanName = name => String(name ?? '').replace(/[{}<>;:()\\]/g, '');
	data.fonts?.list?.forEach(font => {
		const isGoogle = ('g' === font.fOrigin || 1 === font.origin) && 'string' === typeof font.fPath && /^https:\/\/fonts\.googleapis\.com\/[^'"()\\<>]+$/.test(font.fPath);
		if (!isGoogle || true !== window.bBlocksGoogleFonts) font.fPath = '';
		// Any other kind of font lottie-web writes into a <style> of the page, name and address as they are in the file.
		font.fOrigin = 'g';
		font.origin = 1;
		font.fFamily = cleanName(font.fFamily);
	});
	// The letters that come with a file are found by the name of their font, so both names change alike.
	data.chars?.forEach(char => {
		char.fFamily = cleanName(char.fFamily);
	});

	return { data, ids };
};

/**
 * Plays an animation in an element.
 *
 * options: isAutoplay, isLoop, count (0: for ever), isHover, isBounce, isReverse, speed, intermission (ms between two
 * loops), renderer ('svg' or 'canvas'). onState gets 'playing', 'frozen' (off screen), 'paused', 'stopped' or 'ended';
 * onFrame gets the position in percent.
 */
export const createPlayer = (container, data, options, { onState, onFrame }) => {
	const { isAutoplay, count, isHover, isBounce, isReverse, speed, intermission, renderer } = options;
	const doc = container.ownerDocument;

	let isLoop = options.isLoop;
	let state = 'stopped';
	let played = 1; // Which time the animation plays; a bounce is half a time each way.
	let timer = 0;
	let isOnScreen = true;

	const animation = animationManager.loadAnimation({
		container,
		renderer,
		loop: false,
		autoplay: false,
		animationData: data,
		rendererSettings: { progressiveLoad: true, hideOnTransparent: true },
	});
	const start = () => isReverse ? animation.totalFrames * 0.99 : 0;

	const setState = next => {
		state = next;
		onState(next);
	};

	const player = {
		play() {
			if ('ended' === state) {
				played = 1;
				animation.setDirection(isReverse ? -1 : 1);
				animation.goToAndStop(start(), true);
			}
			animation.play();
			setState('playing');
		},
		pause() {
			animation.pause();
			setState('paused');
		},
		stop() {
			clearTimeout(timer);
			played = 1;
			animation.setDirection(isReverse ? -1 : 1);
			animation.goToAndStop(start(), true);
			setState('stopped');
		},
		freeze() {
			animation.pause();
			setState('frozen');
		},
		seek(percent) {
			const frame = Math.round(animation.totalFrames * percent / 100);
			'playing' === state ? animation.goToAndPlay(frame, true) : animation.goToAndStop(frame, true);
			// Moved by hand after the end: play goes on from here.
			'ended' === state && setState('paused');
		},
		isPlaying: () => 'playing' === state,
		setLoop(value) { isLoop = value; },
		destroy() {
			clearTimeout(timer);
			observer?.disconnect();
			doc.removeEventListener('visibilitychange', onShown);
			container.removeEventListener('mouseenter', onEnter);
			container.removeEventListener('mouseleave', onLeave);
			animation.destroy();
		},
	};

	animation.addEventListener('enterFrame', () => onFrame(animation.currentFrame / animation.totalFrames * 100));

	animation.addEventListener('complete', () => {
		if ('playing' !== state) return;

		const isLast = !isLoop || (0 < count && played >= count);
		// The last bounce still goes back to its first frame.
		if (isLast && (!isBounce || 0 === animation.currentFrame)) {
			setState('ended');
			return;
		}

		played += isBounce ? 0.5 : 1;
		timer = setTimeout(() => {
			if ('playing' !== state) return;
			if (isBounce) {
				animation.setDirection(-1 * animation.playDirection);
			} else {
				animation.goToAndStop(start(), true);
			}
			animation.play();
		}, intermission);
	});

	// Nothing plays while the player is off screen or its tab is hidden.
	const onShown = () => {
		const isShown = isOnScreen && !doc.hidden;
		if (!isShown && 'playing' === state) player.freeze();
		if (isShown && 'frozen' === state) player.play();
	};
	doc.addEventListener('visibilitychange', onShown);
	const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
		isOnScreen = entries[entries.length - 1].isIntersecting;
		onShown();
	}) : null;
	observer?.observe(container);

	const onEnter = () => isHover && 'playing' !== state && player.play();
	const onLeave = () => isHover && ['playing', 'ended'].includes(state) && player.stop();
	container.addEventListener('mouseenter', onEnter);
	container.addEventListener('mouseleave', onLeave);

	animation.setSpeed(speed);
	animation.setDirection(isReverse ? -1 : 1);
	isReverse && animation.goToAndStop(start(), true);
	isAutoplay && player.play();

	return player;
};
