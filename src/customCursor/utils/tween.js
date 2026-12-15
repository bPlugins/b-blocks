// Small tween engine for the cursor shapes (it replaced a non-GPL animation library, so the motion stays the same).
// Rules: a tween takes its start values on its first frame, tweens on the same property run
// side by side and the newest is drawn last (so it wins), and a duration of 0 sets the values at once.
// On a DOM element, x, y and scale go into one transform placed after the shapes' CSS centring, and
// width and height into whole-px styles. Any other target is a plain object whose properties are set.

// The eases the shapes use (standard power and elastic curves).
export const power1Out = t => 1 - (1 - t) ** 2; // "power1.out", the default ease
export const power2Out = t => 1 - (1 - t) ** 3; // "power2.out"
export const power3Out = t => 1 - (1 - t) ** 4; // "power3" / "power3.out"
export const elasticOut = period => t => 1 === t ? 1 : 2 ** (-10 * t) * Math.sin((t - period / 4) * (2 * Math.PI / period)) + 1; // "elastic.out(1, period)"

const tweens = [];
const transforms = new WeakMap(); // element → { x, y, scale }
let frame = 0;

const read = (target, prop) => {
	if (!(target instanceof Element)) {
		return target[prop];
	}
	if ('width' === prop || 'height' === prop) {
		return parseFloat(getComputedStyle(target)[prop]) || 0;
	}
	return transforms.get(target)?.[prop] ?? ('scale' === prop ? 1 : 0);
};

const write = (target, prop, value) => {
	if (!(target instanceof Element)) {
		target[prop] = value;
		return;
	}
	if ('width' === prop || 'height' === prop) {
		target.style[prop] = `${Math.round(value)}px`; // whole pixels
		return;
	}
	const transform = { x: 0, y: 0, scale: 1, ...transforms.get(target), [prop]: value };
	transforms.set(target, transform);
	target.style.transform = `translate(-50%, -50%) translate(${transform.x}px, ${transform.y}px)${1 === transform.scale ? '' : ` scale(${transform.scale})`}`;
};

const tick = now => {
	tweens.forEach(tween => {
		tween.from = tween.from || tween.targets.map(target => Object.fromEntries(Object.keys(tween.to).map(prop => [prop, read(target, prop)])));
		const progress = Math.min(1, Math.round((now - tween.start) * 1e4) / 1e4 / tween.duration); // time rounded to 0.1 µs, so a tween ending on a frame ends exactly
		const eased = 1 === progress ? 1 : tween.ease(progress);
		tween.targets.forEach((target, i) => Object.entries(tween.to).forEach(([prop, to]) => write(target, prop, tween.from[i][prop] + (to - tween.from[i][prop]) * eased)));
		tween.done = 1 === progress;
	});
	tweens.splice(0, tweens.length, ...tweens.filter(tween => !tween.done));
	frame = tweens.length ? requestAnimationFrame(tick) : 0;
};

// targets: one target or a list; to: { x, y, scale, width, height } (values that are not numbers are left out, as the
// cursor has no position before the first mouse move); duration in seconds.
export const tween = (targets, to, { duration = 0.5, ease = power1Out } = {}) => {
	const list = [].concat(targets).filter(Boolean);
	const values = Object.fromEntries(Object.entries(to).filter(([, value]) => Number.isFinite(value)));
	if (!list.length || !Object.keys(values).length) {
		return;
	}
	if (!(duration > 0)) {
		list.forEach(target => Object.entries(values).forEach(([prop, value]) => write(target, prop, value)));
		return;
	}
	// Starts at the current frame's time, so its first frame is already one frame in.
	tweens.push({ targets: list, to: values, duration: duration * 1000, ease, start: document.timeline?.currentTime ?? performance.now() });
	frame = frame || requestAnimationFrame(tick);
};
