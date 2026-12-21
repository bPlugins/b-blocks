/**
 * Animated Text player (own code, replaced textillate.js + Lettering.js in 2.2.0).
 *
 * Splits the text into letters or words and plays an Animate.css effect on each one, one after another. With
 * loop on, the text stays 2 s, plays the out effect and starts again. Uses the attributes the block already
 * saves (animateIn, inEffect, inSequence, outEffect, outSequence, loop), so existing blocks keep their settings.
 *
 * Returns a function that stops the animation (for the editor, which restarts it on every settings change).
 */
const DELAY = 75; // ms between two letters or words (textillate's 50 ms × 1.5)
const DISPLAY_TIME = 2000; // ms the whole text stays before the out effect

const order = (count, sequence) => {
	const list = [...Array(count).keys()];

	if ('reverse' === sequence) {
		return list.reverse();
	}
	if ('shuffle' === sequence) {
		for (let i = list.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[list[i], list[j]] = [list[j], list[i]];
		}
	}
	return list;
};

export const animateText = (el, text, attributes) => {
	const { loop, animateIn, inEffect, inSequence, outEffect, outSequence } = attributes || {};
	const timers = [];
	const tokens = [];

	el.textContent = '';
	el.setAttribute('aria-label', text || '');

	String(text || '').split(/(\s+)/).forEach(part => {
		if (!part) {
			return;
		}
		if (/^\s+$/.test(part)) {
			el.appendChild(document.createTextNode(part));
			return;
		}

		const word = document.createElement('span');
		word.setAttribute('aria-hidden', 'true');
		word.style.display = 'inline-block';
		el.appendChild(word);

		if ('word' === animateIn) {
			word.textContent = part;
			tokens.push(word);
			return;
		}

		Array.from(part).forEach(char => {
			const span = document.createElement('span');
			span.style.display = 'inline-block';
			span.textContent = char;
			word.appendChild(span);
			tokens.push(span);
		});
	});

	tokens.forEach(token => {
		token.style.visibility = 'hidden';
	});

	const play = (effect, sequence, after) => {
		const list = order(tokens.length, sequence);
		let longest = 0;

		list.forEach((index, step) => {
			const token = tokens[index];
			const delay = 'sync' === sequence ? DELAY : step * DELAY;

			longest = Math.max(longest, delay);
			timers.push(setTimeout(() => {
				token.className = '';
				void token.offsetWidth; // restart the animation when the same class comes back
				token.className = `animated ${effect}`;
				token.style.visibility = 'visible';
			}, delay));
		});

		const duration = parseFloat(window.getComputedStyle(el).getPropertyValue('--animate-duration')) * 1000 || 1000;
		timers.push(setTimeout(after, longest + duration));
	};

	const cycle = () => {
		play(inEffect, inSequence, () => {
			if (!loop) {
				return;
			}
			timers.push(setTimeout(() => {
				play(outEffect, outSequence, () => {
					tokens.forEach(token => {
						token.style.visibility = 'hidden';
					});
					cycle();
				});
			}, DISPLAY_TIME));
		});
	};

	cycle();

	return () => timers.forEach(timer => clearTimeout(timer));
};
