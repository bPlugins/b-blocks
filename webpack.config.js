const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const TerserPlugin = require("terser-webpack-plugin");
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// bBlocks builds against the public bpl-tools tag named in readme.txt (Source Code), unchanged. Where bBlocks needs a
// shared file to behave differently (security, free build without Pro CSS…), its own copy lives at the same path
// under src/bpl-overrides/ and replaces the bpl-tools file after resolution, so every import of it is covered,
// including imports from inside bpl-tools. src/bpl-overrides/README.md lists each copy and why it exists.
// Real path: webpack resolves symlinks, so a linked bpl-tools folder must be compared by its target.
const BPL_DIR = fs.existsSync(path.resolve(__dirname, '../bpl-tools')) ? fs.realpathSync(path.resolve(__dirname, '../bpl-tools')) : path.resolve(__dirname, '../bpl-tools');
const OVERRIDES_DIR = path.resolve(__dirname, 'src/bpl-overrides');
class BplOverrides {
	apply(compiler) {
		compiler.hooks.normalModuleFactory.tap('BplOverrides', (nmf) => {
			nmf.hooks.afterResolve.tap('BplOverrides', (resolveData) => {
				const data = resolveData.createData;
				const file = data?.resource?.split('?')[0];
				if (!file || !file.startsWith(BPL_DIR + path.sep)) return;
				const local = path.join(OVERRIDES_DIR, path.relative(BPL_DIR, file));
				if (fs.existsSync(local)) {
					data.resource = data.resource.replace(file, local);
					data.userRequest = data.userRequest.replace(file, local);
					// The copy's own relative imports resolve from its folder.
					data.context = path.dirname(local);
				}
			});
		});
		// Warn (never fail) when a replaced bpl-tools file is not the version the copy was made from.
		compiler.hooks.afterCompile.tap('BplOverrides', (compilation) => {
			const manifest = JSON.parse(fs.readFileSync(path.join(OVERRIDES_DIR, 'manifest.json'), 'utf8'));
			Object.entries(manifest.files).forEach(([file, sha256]) => {
				const upstream = path.join(BPL_DIR, file);
				const now = fs.existsSync(upstream) ? crypto.createHash('sha256').update(fs.readFileSync(upstream)).digest('hex') : 'missing';
				if (now !== sha256) {
					compilation.warnings.push(new Error(`bpl-overrides: ../bpl-tools/${file} is not the ${manifest.upstream} file that src/bpl-overrides/${file} replaces. Check out bpl-tools ${manifest.upstream}, or update the copy.`));
				}
			});
		});
	}
}

const plugins = defaultConfig.plugins.filter(p => {
	if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
		return false;
	}
	return true;
}).map(p => {
	if (p.constructor?.name === 'MiniCssExtractPlugin') {
		p.options.ignoreOrder = true;
	}
	return p;
});

const defaultEntry = Object.fromEntries(
	Object.entries(defaultConfig.entry()).filter(([key, __]) => !key.includes('index'))
);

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
	resolve: {
		...defaultConfig.resolve,
		// bpl-tools files take their npm packages from this plugin's node_modules, so bpl-tools needs no npm install.
		modules: [path.resolve(__dirname, 'node_modules'), 'node_modules'],
	},
	plugins: [
		...plugins,
		new ESLintPlugin(),
		new BplOverrides(),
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