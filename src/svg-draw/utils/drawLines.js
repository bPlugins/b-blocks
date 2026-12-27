import { animate, eases } from 'animejs';

/**
 * Draws the paths of an SVG line by line. Used on the page (SVGDraw.js) and in the editor (SVGDrawBackend.js).
 * The saved options keep the names of anime.js 3 (easeInOutQuad, direction: 'reverse'); they are read as anime.js 5 names
 * them, with the same curves. An unknown easing is linear.
 */
export const drawLines = (wrapper, { duration, repeat, direction, delay, easing }) => {
	// An array: anime.js does not know a NodeList that comes from the iframe of the editor.
	const paths = [...(wrapper?.querySelectorAll('svg path') || [])];
	if (!paths.length) return null;

	const [, type, curve] = /^ease(InOut|In|Out)(Quad|Cubic|Quart|Quint|Sine|Expo|Circ|Back|Elastic|Bounce)$/.exec(easing) || [];
	const ease = type ? eases[`${{ In: 'in', Out: 'out', InOut: 'inOut' }[type]}${curve}`] : 'linear';

	// One dash as long as the path: its offset hides the line at the start and shows it at the end.
	paths.forEach(path => path.setAttribute('stroke-dasharray', path.getTotalLength()));

	return animate(paths, {
		strokeDashoffset: { from: path => path.getTotalLength(), to: 0 },
		ease: 'Back' === curve ? ease(2) : 'Elastic' === curve ? ease(1, 0.5) : ease,
		duration: Number(duration) || 0,
		delay: (path, i) => i * (Number(delay) || 0),
		loop: repeat,
		reversed: 'reverse' === direction,
		alternate: 'alternate' === direction,
	});
};
