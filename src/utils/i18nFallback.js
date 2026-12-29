// Import this first in a view.js whose block had no wp-i18n before 2.2.0. A page that a cache saved back then does not
// load it, and the block would stop with an error: its texts then stay in English. When wp-i18n is there, nothing happens.
const same = text => text;
const plural = (single, many, number) => 1 === number ? single : many;

window.wp = window.wp || {};
if (!window.wp.i18n) {
	window.wp.i18n = { __: same, _x: same, _n: plural, _nx: plural, isRTL: () => 'rtl' === document.documentElement.dir };
}
