const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const TerserPlugin = require("terser-webpack-plugin");
const path = require('path');
const { sources } = require('webpack');
const { rename } = require('./src/bplToolsNames');

const defaultEntry = Object.fromEntries(
	Object.entries(defaultConfig.entry()).filter(([key, __]) => !key.includes('index'))
);

// WordPress loads the right-to-left file only of a block's own style (view-rtl.css). Nothing loads these.
const unusedRTL = /^(index|admin-dashboard|script|template-library|advanced|cursor\/(cursor|settings)|b-blocks-ai\/content-generate-ai|image-gallery\/swiper-lazy)-rtl\.css$/;

// The last look at the files before they are written: removes the unused ones, and no list of dependencies (*.asset.php)
// answers when its address is opened directly.
class LastStep {
	apply(compiler) {
		compiler.hooks.compilation.tap('LastStep', compilation => {
			compilation.hooks.processAssets.tap({ name: 'LastStep', stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT }, assets => {
				Object.keys(assets).forEach(name => {
					if (unusedRTL.test(name) || /^gif\/view\.(js|asset\.php)$/.test(name)) {
						compilation.deleteAsset(name);
					} else if (name.endsWith('.css')) {
						compilation.updateAsset(name, source => new sources.RawSource(source.source().toString().replace(/\/\*\s*rtl:(begin|end):ignore\s*\*\//g, '')));
					} else if (name.endsWith('.asset.php')) {
						compilation.updateAsset(name, source => new sources.RawSource(source.source().toString().replace(/^<\?php (?!if )/, "<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ")));
					}
				});
			});
		});
	}
}

// Swiper, DataTables and Animate.css style plain class names and :root, so their CSS would also reach the sliders, tables
// and animations of other plugins and of the theme. This PostCSS plugin keeps it inside our blocks. :where() adds no specificity.
const blockSl = `:where([class*='wp-block-b-blocks-'])`;
// DataTables adds the floating header, the "Copied" message and the menu background to <body>.
const tableSl = `:where([class*='wp-block-b-blocks-'], body > .dtfh-floatingparent, body > .dt-button-info, body > .dt-button-background)`;
// Animate.css moves only the text of the Animated Text block (.animated, .pulse, .fadeIn ... are also Elementor's names).
// Keep it at 4.1.1 in package.json: its newer code has the Hippocratic License, which does not go with the GPL.
const animateSl = ':where(.wp-block-b-blocks-animated-text)';
// The :root variables of Swiper and Animate.css become the fallback where they are used: a site can still set them itself.
const rootVars = {
	'--swiper-theme-color': '#007aff', '--swiper-navigation-size': '44px',
	'--animate-duration': '1s', '--animate-delay': '1s', '--animate-repeat': '1',
};

// The build turns left and right around for right-to-left languages (view-rtl.css). These rules keep their side: the user
// chose it, the block's script sets the position too, or the drawing has no other side (a circle, a check mark).
const keepSide = new RegExp([
	'bBlocks-blockquote-align-', 'bBlocksProcessStepsAlign', 'b-blocks-divider-align-', 'b-blocks-comparison-table-align-', 'b-blocks-off-canvas-(align|side|overlay)-',
	'bBlocksNavigation-(vertical|horizontal)-align-', 'bBlocksSliderContent-(top|center|bottom)-', 'bBlocks-fbPage-wrapper', 'b-blocks-facebookEmbed-wrapper',
	'bBlocksFlipBoxesItem\\[data-direction', 'b-blocks-comparison-table-tooltip', 'wp-block-b-blocks-image-comparison', 'wp-block-b-blocks-infographic', 'bBlocksInfographic',
	'b-blocks-instagram-nav', 'bBlocksSkillBarCircular svg', 'b-blocks-b-form-checkmark:after',
].join('|'));

const scopeLibraryCSS = {
	postcssPlugin: 'b-blocks-scope-library-css',
	OnceExit(root, { Comment }) {
		const keyframes = {};

		root.walk(node => {
			const file = node.source?.input?.file || '';

			// An icon class of bpl-tools that no block here uses: with !important it would color other plugins' icons.
			if ('rule' === node.type && /[\\/]bpl-tools[\\/]/.test(file) && node.selectors.every(sl => /svg\.bPlBlockIcon$/.test(sl))) {
				node.remove();
				return;
			}

			// Styles of bPlugins' Pro plugins (Pro filter, Get Access button, premium notice, license switch) and helpers
			// that no part of this plugin uses.
			if ('rule' === node.type && /[\\/]bpl-tools[\\/]/.test(file)) {
				const selectors = node.selectors.filter(sl => !/\.(toPricing|is-pro|sidebarAccess|pricingLicense(Switcher|Btn)|DayPicker[\w-]*|bPlGap(0|3|5|10|15|20|35)|bPlMB(3|30|35)|bplAdvRangeColor|rateUs|panelCustomTab|customSingleTab|helpTooltip)\b|\.bPlNotice\.premium\b/.test(sl));
				if (!selectors.length) {
					node.remove();
					return;
				}
				if (selectors.length < node.selectors.length) node.selectors = selectors;
			}

			const isSwiper = /[\\/]node_modules[\\/]swiper[\\/]/.test(file);
			const isAnimate = /[\\/]node_modules[\\/]animate\.css[\\/]/.test(file);
			if (!isSwiper && !isAnimate && !/[\\/]node_modules[\\/]datatables\.net/.test(file)) return;

			if ('atrule' === node.type && /keyframes$/.test(node.name)) {
				keyframes[node.params] = `b-blocks-${node.params}`;
				node.params = keyframes[node.params];
				return;
			}
			if ('rule' !== node.type || /keyframes$/.test(node.parent.name || '')) return;

			if (isSwiper || isAnimate) {
				if (':root' === node.selector) {
					node.walkDecls(({ prop, value }) => {
						if (rootVars[prop] !== value) throw node.error(`Update rootVars in webpack.config.js: ${prop}: ${value}`);
					});
					node.remove();
					return;
				}
				node.walkDecls(decl => {
					decl.value = decl.value.replace(/var\((--[\w-]+)\)/g, (all, name) => rootVars[name] ? `var(${name}, ${rootVars[name]})` : all);
				});
			}

			// A rule written inside another rule: the outer one is already limited to our blocks.
			for (let up = node.parent; up; up = up.parent) {
				if ('rule' === up.type) return;
			}

			node.selectors = node.selectors.map(sl => {
				// Parts on <body> themselves, not inside one of the parts above.
				if (/^(html\.dark )?div\.dtr-modal/.test(sl)) return sl.replace('div.dtr-modal', 'body > div.dtr-modal');
				if (/^(html\.dark )?div\.(dt-button-info|dt-button-background)/.test(sl)) return sl;
				if (':root' === sl) return tableSl;

				// Dark mode and text direction are set on <html>, outside the block.
				const outside = sl.match(/^(?::root|html|\*?\[dir=rtl\])(?:\.[\w-]+|\[[^\]]+\])*(?=\s|$)/)?.[0] || '';
				return [outside, isAnimate ? animateSl : isSwiper ? blockSl : tableSl, sl.slice(outside.length).trim()].filter(Boolean).join(' ');
			});
		});

		root.walkDecls(/^(-\w+-)?animation(-name)?$/, decl => {
			if (!/[\\/]node_modules[\\/]/.test(decl.source?.input?.file || '')) return;
			decl.value = decl.value.replace(/[\w-]+/g, word => keyframes[word] || word);
		});

		// src/bplToolsNames.js, for the styles.
		root.walk(node => {
			['selector', 'params', 'prop', 'value'].forEach(key => {
				if ('string' === typeof node[key] && /\bb[Pp]l/.test(node[key])) node[key] = rename(node[key]);
			});
		});

		// Swiper and DataTables have their own right-to-left rules, and the user chose the side an Animate.css effect comes from.
		root.walk(node => {
			if ('rule' !== node.type && !/keyframes$/.test(node.name || '')) return;
			for (let up = node.parent; up; up = up.parent) {
				if ('rule' === up.type || /keyframes$/.test(up.name || '')) return;
			}
			if (!/[\\/]node_modules[\\/](swiper|animate\.css|datatables\.net)/.test(node.source?.input?.file || '') && !keepSide.test(node.selector || node.params)) return;
			node.before(new Comment({ text: 'rtl:begin:ignore' }));
			node.after(new Comment({ text: 'rtl:end:ignore' }));
		});
	},
};

const rules = defaultConfig.module.rules.map(rule => {
	if (Array.isArray(rule.use)) {
		rule.use.forEach(({ loader, options }) => {
			if (loader?.includes('postcss-loader')) options.postcssOptions.plugins.push(scopeLibraryCSS);
		});
	}
	return rule;
});

const entry = {
	...defaultEntry,
	index: './src/index.js',
	script: './src/script.js',
	'admin-dashboard': './src/admin/dashboard.js',
	'template-library': './src/backend/template-library.js',
	advanced: '../bpl-tools/Advanced/style.js',
	'cursor/cursor': './src/customCursor/customCursor.js',
	'cursor/settings': './src/customCursor/Settings.js',
	'b-blocks-ai/content-generate-ai': './src/backend/ContentGenerateApi/ContentGenerateApi.js',
	// Only its styles: the GIF block has no page script (LastStep removes the empty one).
	'gif/view': './src/gif/view.js'
};

module.exports = {
	...defaultConfig,
	entry,
	module: {
		...defaultConfig.module,
		rules: [
			...rules,
			// Before Babel, so the translation files see the fixed code too.
			// Loaders run from the last to the first: the fixes look for bpl-tools' own names.
			{ test: /[\\/]bpl-tools[\\/](?!node_modules).*\.js$/, enforce: 'pre', use: [path.resolve(__dirname, 'src/bplToolsNames.js'), path.resolve(__dirname, 'src/bplToolsFixes.js')] },
			{ test: /\.js$/, include: path.resolve(__dirname, 'src'), enforce: 'pre', loader: path.resolve(__dirname, 'src/bplToolsNames.js') },
		],
	},
	resolve: {
		...defaultConfig.resolve,
		// bpl-tools files take their npm packages from this plugin's node_modules, so bpl-tools needs no npm install.
		modules: [path.resolve(__dirname, 'node_modules'), 'node_modules'],
		alias: {
			...defaultConfig.resolve?.alias,
			// bpl-tools' CustomCodeEditor: our own editor in place of react-ace, and no worker file (it runs without one).
			'react-ace$': path.resolve(__dirname, 'src/utils/AceEditor.js'),
			'ace-builds/src-noconflict/worker-css': false,
		},
	},
	plugins: [
		...defaultConfig.plugins,
		new ESLintPlugin(),
		new LastStep(),
	],
	optimization: {
		minimizer: [
			new TerserPlugin({
				extractComments: false,
				parallel: true,
				terserOptions: {
					compress: { passes: 2 },
					mangle: { reserved: ['__', '_n', '_nx', '_x'] },
					format: {
						comments: /translators:/i,
						max_line_len: 8000,
					},
				},
			}),
		],
	},
};