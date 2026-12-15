// bpl-tools strings get the plugin's text domain, and every string in src/ and ../bpl-tools is collected
// into languages/b-blocks-js.pot while the plugin builds (see ../bpl-tools/i18n/readme.md).
// The JS POT is only written while babel runs: build cold (npm run clean:cache) before npm run i18n.
module.exports = {
	presets: ['@wordpress/babel-preset-default'],
	plugins: [
		['../bpl-tools/i18n/babel-plugin-text-domain', { domain: 'b-blocks' }],
		['@wordpress/babel-plugin-makepot', { output: 'languages/b-blocks-js.pot' }]
	]
};