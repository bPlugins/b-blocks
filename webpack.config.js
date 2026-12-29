const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const TerserPlugin = require("terser-webpack-plugin");
const path = require('path');

// No *-rtl.css files in the build.
const plugins = defaultConfig.plugins.filter(p => 'RtlCssPlugin' !== p.constructor.name);

const defaultEntry = Object.fromEntries(
	Object.entries(defaultConfig.entry()).filter(([key, __]) => !key.includes('index'))
);

// Swiper and DataTables style plain class names and :root, so their CSS would also reach the sliders and tables of
// other plugins and of the theme. This PostCSS plugin keeps it inside our blocks. :where() adds no specificity.
const blockSl = `:where([class*='wp-block-b-blocks-'])`;
// DataTables adds the floating header, the "Copied" message and the menu background to <body>.
const tableSl = `:where([class*='wp-block-b-blocks-'], body > .dtfh-floatingparent, body > .dt-button-info, body > .dt-button-background)`;
// Swiper's :root variables become the fallback where they are used: a site can still set them itself.
const swiperVars = { '--swiper-theme-color': '#007aff', '--swiper-navigation-size': '44px' };

const scopeLibraryCSS = {
	postcssPlugin: 'b-blocks-scope-library-css',
	OnceExit(root) {
		const keyframes = {};

		root.walk(node => {
			const file = node.source?.input?.file || '';

			// An icon class of bpl-tools that no block here uses: with !important it would color other plugins' icons.
			if ('rule' === node.type && /[\\/]bpl-tools[\\/]/.test(file) && node.selectors.every(sl => /svg\.bPlBlockIcon$/.test(sl))) {
				node.remove();
				return;
			}

			// Styles of bPlugins' Pro plugins (Pro filter, Get Access button, premium notice): the free plugin shows none of them.
			if ('rule' === node.type && /[\\/]bpl-tools[\\/]/.test(file)) {
				const selectors = node.selectors.filter(sl => !/\.(toPricing|is-pro|sidebarAccess)\b|\.bPlNotice\.premium\b/.test(sl));
				if (!selectors.length) {
					node.remove();
					return;
				}
				if (selectors.length < node.selectors.length) node.selectors = selectors;
			}

			const isSwiper = /[\\/]node_modules[\\/]swiper[\\/]/.test(file);
			if (!isSwiper && !/[\\/]node_modules[\\/]datatables\.net/.test(file)) return;

			if ('atrule' === node.type && /keyframes$/.test(node.name)) {
				keyframes[node.params] = `b-blocks-${node.params}`;
				node.params = keyframes[node.params];
				return;
			}
			if ('rule' !== node.type || /keyframes$/.test(node.parent.name || '')) return;

			if (isSwiper) {
				if (':root' === node.selector) {
					node.walkDecls(({ prop, value }) => {
						if (swiperVars[prop] !== value) throw node.error(`Update swiperVars in webpack.config.js: ${prop}: ${value}`);
					});
					node.remove();
					return;
				}
				node.walkDecls(decl => {
					decl.value = decl.value.replace(/var\((--[\w-]+)\)/g, (all, name) => swiperVars[name] ? `var(${name}, ${swiperVars[name]})` : all);
				});
			}

			// A rule written inside another rule: the outer one is already limited to our blocks.
			for (let up = node.parent; up; up = up.parent) {
				if ('rule' === up.type) return;
			}

			node.selectors = node.selectors.map(sl => {
				// Parts on <body> themselves, not inside one of the parts above.
				if (/^(html\.dark )?div\.(dt-button-info|dt-button-background|dtr-modal)/.test(sl)) return sl;
				if (':root' === sl) return tableSl;

				// Dark mode and text direction are set on <html>, outside the block.
				const outside = sl.match(/^(?::root|html|\*?\[dir=rtl\])(?:\.[\w-]+|\[[^\]]+\])*(?=\s|$)/)?.[0] || '';
				return [outside, isSwiper ? blockSl : tableSl, sl.slice(outside.length).trim()].filter(Boolean).join(' ');
			});
		});

		root.walkDecls(/^(-\w+-)?animation(-name)?$/, decl => {
			if (!/[\\/]node_modules[\\/]/.test(decl.source?.input?.file || '')) return;
			decl.value = decl.value.replace(/[\w-]+/g, word => keyframes[word] || word);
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
	'b-blocks-ai/content-generate-ai': './src/backend/ContentGenerateApi/ContentGenerateApi.js'
};

module.exports = {
	...defaultConfig,
	entry,
	module: {
		...defaultConfig.module,
		rules: [
			...rules,
			// Before Babel, so the translation files see the fixed code too.
			{ test: /[\\/]bpl-tools[\\/](?!node_modules).*\.js$/, enforce: 'pre', loader: path.resolve(__dirname, 'src/bplToolsFixes.js') },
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
		...plugins,
		new ESLintPlugin(),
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