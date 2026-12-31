// The WordPress.org rules that a script can check, so every run gives the same answer (an AI review does not).
// The IDs (SEC-10, STD-4 ...) are the ones of the bPlugins WP.org Release Checklist.
//
//   node .github/scripts/wporg-checks.mjs                       checks the source
//   node .github/scripts/wporg-checks.mjs --dist <folder>       and the unpacked release zip
//   node .github/scripts/wporg-checks.mjs --root <plugin>       another plugin
//
// Run by .github/workflows/plugin-check.yml. An error ends with exit code 1. A warning is a lead for a person.
// Use --dist only with a release build: the build/ of a running `npm start` is a development build.
import { appendFileSync, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, sep } from 'node:path';

const argument = (name) => {
	const at = process.argv.indexOf(name);
	return at < 0 ? '' : resolve(process.argv[at + 1] || '.');
};
const root = argument('--root') || process.cwd();
const dist = argument('--dist');

// Findings of this plugin that a person looked at and accepted, each with the reason.
const acceptedFile = join(root, '.github', 'scripts', 'wporg-accepted.json');
const accepted = existsSync(acceptedFile) ? JSON.parse(readFileSync(acceptedFile, 'utf8')) : [];

// Addresses that are only named or linked to. Every other host in the code must be in readme.txt.
const linkOnlyHosts = /(^|\.)(w3\.org|wp\.org|wordpress\.org|example\.(com|org)|gnu\.org|github\.com|npmjs\.com|bplugins\.com|bblockswp\.com)$/;
const cdnHosts = /cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|esm\.sh|cdn\.skypack\.dev|ajax\.googleapis\.com|cdn\.plyr\.io|code\.jquery\.com|use\.fontawesome\.com/;
const competitors = /\b(beaf|elementor|spectra|kadence|stackable|essential blocks|otter blocks|getwid|generateblocks|divi)\b/i;
const proWords = /\bproValues\b|\bisPremium\b|__premium_only|\blabelPro\b|bplProIdentifier|can_use_premium_code|[{,\s]pro:\s*(true|false|!0|!1)/;
const proSelectors = /\.(toPricing|is-pro|sidebarAccess|labelPro|bplProIdentifier|pricingLicense\w*)\b|\.\w*Notice\.premium\b/;

const findings = [];
const report = (level, rule, file, line, message) => {
	const path = file.split(sep).join('/');
	if (!accepted.some(item => item.rule === rule && item.file === path && message.includes(item.text || ''))) {
		findings.push({ level, rule, path, line, message });
	}
};
const error = (...args) => report('error', ...args);
const warning = (...args) => report('warning', ...args);

const walk = (folder, skip = /^$/) => !existsSync(folder) ? [] : readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
	const path = join(folder, entry.name);
	if (skip.test(entry.name)) return [];
	return entry.isDirectory() ? walk(path, skip) : [path];
});
const read = (path) => existsSync(path) ? readFileSync(path, 'utf8') : '';
const lineOf = (text, index) => text.slice(0, index).split('\n').length;
const eachMatch = (text, pattern, run) => {
	for (const match of text.matchAll(new RegExp(pattern.source, [...new Set(`${pattern.flags}g`)].join('')))) run(match, lineOf(text, match.index));
};
// Comments become spaces, so the line numbers stay right.
const withoutPhpComments = (text) => text.replace(/\/\*[\s\S]*?\*\/|(?<=^|[\s;{}(),])(?:\/\/|#(?!\[)).*$/gm, all => all.replace(/[^\n]/g, ' '));

const mainFile = readdirSync(root).filter(name => name.endsWith('.php')).find(name => /^[\s*]*Plugin Name:/m.test(read(join(root, name))));
if (!mainFile) {
	console.error(`No plugin in ${root}`);
	process.exit(2);
}
const main = read(join(root, mainFile));
const header = (name) => main.match(new RegExp(`^[\\s*]*${name}:\\s*(.+?)\\s*$`, 'm'))?.[1] || '';
const domain = header('Text Domain');
const version = header('Version');
const readme = read(join(root, 'readme.txt'));

// The plugin's own source: no libraries, no build.
const own = walk(root, /^(node_modules|vendor|build|dist|assets|freemius.*|\..*)$/);
const ownPhp = own.filter(path => path.endsWith('.php'));
const ownJs = own.filter(path => /\.jsx?$/.test(path) && relative(root, path).startsWith(`src${sep}`));
const blocks = own.filter(path => path.endsWith(`${sep}block.json`));
const name = (path) => relative(path.startsWith(dist || '\0') ? dist : root, path);

const fromPlugin = createRequire(join(root, 'package.json'));
const { parse } = fromPlugin('@babel/parser');
const postcss = fromPlugin('postcss');

// ---------------------------------------------------------------------------------------------- JavaScript

const domainPlace = { __: 1, _x: 2, _n: 3, _nx: 4 };
const texts = new Set();
const notTranslated = [];
const namedHosts = new Set();

const visit = (node, run) => {
	if (!node || 'object' !== typeof node) return;
	if (Array.isArray(node)) {
		node.forEach(child => visit(child, run));
		return;
	}
	if ('string' !== typeof node.type) return;
	run(node);
	for (const key in node) {
		if ('loc' !== key && !key.endsWith('omments')) visit(node[key], run);
	}
};
const textOf = (node) => {
	if ('StringLiteral' === node?.type) return node.value;
	if ('TemplateLiteral' === node?.type && !node.expressions.length) return node.quasis[0].value.cooked;
	if ('BinaryExpression' === node?.type && '+' === node.operator) {
		const [left, right] = [textOf(node.left), textOf(node.right)];
		return undefined === left || undefined === right ? undefined : left + right;
	}
	return undefined;
};
const parseJs = (path) => {
	try {
		return parse(read(path), { sourceType: 'unambiguous', plugins: ['jsx'], errorRecovery: true });
	} catch (e) {
		error('TRL-7', name(path), e.loc?.line || 1, `the file cannot be read as JavaScript: ${e.message}`);
		return null;
	}
};
const checkTranslation = (node, path, built) => {
	if ('CallExpression' !== node.type) return;
	const callee = 'SequenceExpression' === node.callee.type ? node.callee.expressions.at(-1) : node.callee;
	const called = 'Identifier' === callee.type ? callee.name : 'MemberExpression' === callee.type && !callee.computed ? callee.property.name : '';
	if (!Object.hasOwn(domainPlace, called) || !node.arguments.length) return;

	const text = textOf(node.arguments[0]);
	const used = node.arguments[domainPlace[called]];
	if (undefined === text) {
		// In the build this can be a library's own function with the same short name.
		if (!built) error('STD-4', name(path), node.loc.start.line, `${called}() needs its text as a plain string, not a variable`);
		return;
	}
	if (textOf(used) !== domain) {
		error('STD-4', name(path), node.loc.start.line, `${called}( '${text.slice(0, 50)}' ) has ${used ? 'another' : 'no'} text domain, it must be '${domain}'`);
		return;
	}
	if (built) texts.add(text);
};

for (const path of ownJs) {
	const code = read(path);
	const tree = parseJs(path);
	const inAdmin = /^src\/(admin|backend)\//.test(name(path).split(sep).join('/'));

	visit(tree, node => {
		const line = node.loc?.start.line;
		checkTranslation(node, path, false);

		const string = 'StringLiteral' === node.type ? node.value : 'TemplateElement' === node.type ? node.value.raw : '';
		for (const [, host] of string.matchAll(/https?:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi)) checkHost(host, path, line);

		if ('JSXAttribute' === node.type && 'StringLiteral' === node.value?.type && /^(label|title|help|placeholder|aria-label)$/.test(node.name.name) && /[a-z]{3}/i.test(node.value.value)) notTranslated.push([path, line, node.value.value]);
		if ('JSXText' === node.type && /[a-z]{3}/i.test(node.value)) notTranslated.push([path, line + node.value.match(/^\s*/)[0].split('\n').length - 1, node.value.trim()]);

		// Styles for phones that read the value for tablets, or the other way round: that setting then does nothing.
		if ('TemplateLiteral' === node.type) {
			let screen = '';
			node.expressions.forEach(expression => {
				const used = code.slice(expression.start, expression.end);
				if (/^(mobile|tab(let)?)Breakpoint$/i.test(used)) {
					screen = /^mobile/i.test(used) ? 'mobile' : 'tablet';
					return;
				}
				const other = 'mobile' === screen ? 'tablet' : 'mobile';
				if (screen && !/Breakpoint\b/i.test(used) && new RegExp(`\\b${other}\\b`).test(used) && !new RegExp(`\\b${screen}\\b`).test(used)) {
					warning('TRL-7', name(path), expression.loc.start.line, `the ${screen} styles read a ${other} value: ${used.replace(/\s+/g, ' ').slice(0, 70)}`);
				}
			});
		}

		if (inAdmin && 'JSXOpeningElement' === node.type && 'iframe' === node.name.name) error('REM-4', name(path), line, 'an iframe on an admin page');

		// select( 'core/editor' ).x: that store is missing on Appearance → Widgets.
		if ('MemberExpression' === node.type && 'CallExpression' === node.object.type && 'select' === node.object.callee.name && 'core/editor' === textOf(node.object.arguments[0])) {
			error('STD-13', name(path), line, "select( 'core/editor' ) is empty on Appearance → Widgets: use ?.");
		}
	});

	eachMatch(code, proWords, ([word], line) => error('TRL-4', name(path), line, `Pro leftover: ${word.trim()}`));
	checkPluginInstall(code, path);
	eachMatch(code, /['"`](demo title|key[1-9])['"`]/i, ([word], line) => error('RDM-5', name(path), line, `placeholder text ${word}`));
}

function checkHost(host, path, line) {
	const lower = host.toLowerCase();
	if (cdnHosts.test(lower)) error('REM-2', name(path), line, `${lower} is a CDN: the file must come from the plugin`);
	else if (!linkOnlyHosts.test(lower) && !readme.includes(lower.replace(/^www\./, '')) && !namedHosts.has(lower)) {
		namedHosts.add(lower);
		warning('SVC-1', name(path), line, `${lower} is not in readme.txt: name it under External Services if the code sends a request there`);
	}
}
function checkPluginInstall(code, path) {
	eachMatch(code, /wp\/v2\/plugins|updates\.installPlugin|action=(install-plugin|activate)\b|\b(de)?activate_plugins?\s*\(|\bdelete_plugins\s*\(|Plugin_Upgrader/, ([word], line) => error('ADM-4', name(path), line, `installs, activates or deactivates a plugin: ${word}`));
	eachMatch(code, /reviews\/?\?filter=5/, (__, line) => error('ADM-6', name(path), line, 'the review link asks for five stars'));
}

// ---------------------------------------------------------------------------------------------- PHP

const phpRules = [
	['SEC-13', /<<<\s*['"]?[A-Z_]/i, 'heredoc'],
	['STD-11', /\b(ini_set|error_reporting|date_default_timezone_set|set_time_limit)\s*\(|<\?(?!php|=|xml)/, 'not allowed in a plugin'],
	['STD-5', /dirname\(\s*(__DIR__|dirname\b)|dirname\(\s*__FILE__\s*,|__DIR__\s*\.\s*['"]\/?\.\.\//, 'climbs out of its folder: use plugin_dir_path()'],
	['SEC-12', /\bmove_uploaded_file\s*\(|ALLOW_UNFILTERED_UPLOADS/, 'use wp_handle_upload()'],
	['SEC-6', /(?<![>:\w])extract\s*\(|\$this->\{\s*\$_(GET|POST|REQUEST)/, 'names taken from a list'],
	['SEC-8', /['"]sslverify['"]\s*=>\s*false/, 'the certificate is not checked'],
	['SEC-3', /data-attributes=(['"])<\?php\s+echo\s+esc_attr\(\s*wp_json_encode\(/, 'block settings go out without the cleaner of the plugin'],
	['TRL-1', proWords, 'Pro leftover'],
	['REM-5', /pre_set_site_transient_update_plugins|^[\s*]*Update URI:/m, 'own updates'],
	['ADM-3', /remove_all_actions\(\s*['"](all_|user_|network_)?admin_notices/, 'removes the notices of other plugins'],
];

for (const path of ownPhp) {
	const code = withoutPhpComments(read(path));
	phpRules.forEach(([rule, pattern, why]) => eachMatch(code, pattern, ([word], line) => error(rule, name(path), line, `${word.trim().slice(0, 60)}: ${why}`)));
	if (/<iframe/i.test(code) && /Dashboard|Admin/.test(name(path))) error('REM-4', name(path), 1, 'an iframe on an admin page');
	checkPluginInstall(code, path);
	eachMatch(code, /https?:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/i, ([, host], line) => checkHost(host, path, line));
}

// ---------------------------------------------------------------------------------------------- block.json

const enumInPhp = ownPhp.some(path => /\['align'\]\['enum'\]\s*=/.test(read(path)));
const checkBlock = (path) => {
	let block;
	try {
		block = JSON.parse(read(path));
	} catch (e) {
		error('TRL-7', name(path), 1, `not valid JSON: ${e.message}`);
		return null;
	}
	if (3 !== block.apiVersion) error('STD-9', name(path), 1, `apiVersion is ${block.apiVersion}, it must be 3`);
	return block;
};
for (const path of blocks) {
	const block = checkBlock(path);
	if (!block) continue;
	const attributes = block.attributes || {};
	const at = (word) => lineOf(read(path), Math.max(0, read(path).indexOf(word)));

	if (/^(core|wordpress)\//.test(block.name)) error('STD-7', name(path), at('"name"'), `the name ${block.name} is not ours`);
	if (block.textdomain !== domain) error('STD-4', name(path), at('"textdomain"'), `textdomain is '${block.textdomain || ''}', it must be '${domain}'`);
	if (block.version && block.version !== version) error('RDM-3', name(path), at('"version"'), `version ${block.version}, the plugin is ${version}`);
	if ('string' === attributes.align?.type && !attributes.align.enum && !enumInPhp) error('SEC-2', name(path), at('"align"'), 'align takes any text: list the allowed values in "enum"');
	Object.keys(block.example?.attributes || {}).filter(key => !attributes[key]).forEach(key => error('LIB-4', name(path), at('"example"'), `the example uses "${key}", which is not a setting of the block`));
	(block.keywords || []).forEach(word => {
		if (/^key\d$/i.test(word)) error('RDM-5', name(path), at(`"${word}"`), `placeholder keyword "${word}"`);
		if (competitors.test(word)) error('RDM-2', name(path), at(`"${word}"`), `the keyword "${word}" names another plugin`);
	});
}

// ---------------------------------------------------------------------------------------------- readme and versions

const field = (label) => readme.match(new RegExp(`^${label}:\\s*(.+?)\\s*$`, 'm'))?.[1] || '';
const readmeLine = (word) => lineOf(readme, Math.max(0, readme.indexOf(word)));

const versions = { 'readme.txt Stable tag': field('Stable tag') };
ownPhp.forEach(path => eachMatch(read(path), /define\(\s*['"](\w+_VERSION)['"]\s*,\s*['"](\d+\.\d+[\d.]*)['"]/, ([, constant, found]) => { versions[`${name(path)} ${constant}`] = found; }));
if (existsSync(join(root, 'package.json'))) versions['package.json'] = JSON.parse(read(join(root, 'package.json'))).version;
const pot = read(join(dist || root, 'languages', `${domain}.pot`));
if (pot) versions[`languages/${domain}.pot`] = pot.match(/Project-Id-Version:.*?(\d+\.\d+[\d.]*)\\n/)?.[1] || 'none';
Object.entries(versions).filter(([, found]) => found !== version).forEach(([where, found]) => error('RDM-3', where.split(' ')[0], 1, `${where} says ${found || 'nothing'}, ${mainFile} says ${version}`));

[['Requires at least', 'STD-3'], ['Requires PHP', 'STD-2'], ['License', 'LIC-7']].forEach(([label, rule]) => {
	if (field(label) !== header(label)) error(rule, 'readme.txt', readmeLine(label), `${label} is '${field(label)}' here and '${header(label)}' in ${mainFile}`);
});
['Contributors', 'Tags', 'Tested up to', 'License URI'].filter(label => !field(label)).forEach(label => error('RDM-6', 'readme.txt', 1, `${label} is missing`));

const tags = field('Tags').split(',').map(tag => tag.trim()).filter(Boolean);
if (tags.length > 5) error('RDM-2', 'readme.txt', readmeLine('Tags:'), `${tags.length} tags, 5 are allowed`);
tags.filter(tag => competitors.test(tag)).forEach(tag => error('RDM-2', 'readme.txt', readmeLine('Tags:'), `the tag "${tag}" names another plugin`));
const short = readme.split(/\n\s*\n/)[1]?.trim() || '';
if (!short || short.length > 150) error('RDM-6', 'readme.txt', readmeLine(short), `the short description has ${short.length} characters, 150 are allowed`);
readme.split(/^== (?=\S)/m).slice(1).forEach(part => {
	const words = part.split(/\s+/).length;
	if (words > 2500) error('SVC-5', 'readme.txt', readmeLine(`== ${part.slice(0, 20)}`), `${part.split(' ==')[0]} has ${words} words, 2,500 are allowed`);
});

// The same version must have the same date in every changelog.
const plainDate = (date) => date.replace(/,/g, '').replace(/\b0(\d)\b/, '$1').trim().toLowerCase();
const changelogs = ['readme.txt', 'changelog.txt', ...own.filter(path => /[\\/]changeLog\.js$/.test(path)).map(path => relative(root, path))]
	.filter(file => existsSync(join(root, file)))
	.map(file => [file, new Map([...read(join(root, file)).matchAll(/^(?:=\s*|\s*version:\s*['"`])(\d+\.\d+[\d.]*)\s+[-–]\s+([^='"`\n]+)/gm)].map(([, v, date]) => [v, plainDate(date)]))]);
const firstDates = changelogs[0][1];
changelogs.forEach(([file, dates]) => {
	if (!dates.has(version)) error('RDM-3', file, 1, `no entry for ${version}`);
});
changelogs.slice(1).forEach(([file, dates], index) => {
	[...changelogs[0][1], ...(index ? changelogs[1][1] : [])].forEach(([v, date]) => {
		if (dates.has(v) && dates.get(v) !== date) error('RDM-3', file, lineOf(read(join(root, file)), read(join(root, file)).indexOf(v)), `${v} is dated "${dates.get(v)}" here and "${date}" in ${firstDates.has(v) ? 'readme.txt' : 'changelog.txt'}`);
	});
});

// ---------------------------------------------------------------------------------------------- what ships

if (dist) {
	const shipped = walk(dist);
	const built = shipped.filter(path => name(path).startsWith(`build${sep}`));

	shipped.filter(path => /(\.(map|zip|bak|orig|log|swp|psd|sql)|\.DS_Store)$|[\\/](node_modules|\.git)[\\/]|[\\/]\._/.test(path)).forEach(path => error('LIB-4', name(path), 1, 'must not ship'));
	built.filter(path => 0 === statSync(path).size).forEach(path => warning('LIB-4', name(path), 1, 'an empty file'));

	shipped.filter(path => path.endsWith('.php') && !/^vendor[\\/](autoload\.php|composer[\\/]|enshrined[\\/])/.test(name(path)))
		.filter(path => !/defined\(\s*['"](ABSPATH|WP_UNINSTALL_PLUGIN)['"]/.test(read(path)) && withoutPhpComments(read(path)).replace(/<\?php|\?>/g, '').trim())
		.forEach(path => error('SEC-10', name(path), 1, 'no ABSPATH check'));

	// Every file a block names is there, and its style has the right-to-left copy that WordPress loads by itself.
	built.filter(path => path.endsWith(`${sep}block.json`)).forEach(path => {
		const block = checkBlock(path);
		if (!block) return;
		const files = (key) => [block[key] || []].flat().filter(file => 'string' === typeof file && file.startsWith('file:')).map(file => join(dirname(path), file.slice(5)));
		['editorScript', 'script', 'viewScript', 'viewScriptModule', 'style', 'editorStyle', 'viewStyle', 'render'].flatMap(files).filter(file => !existsSync(file)).forEach(file => error('TRL-7', name(path), 1, `names ${relative(dirname(path), file)}, which does not ship`));
		['style', 'viewStyle'].flatMap(files).filter(file => existsSync(file) && !existsSync(file.replace(/\.css$/, '-rtl.css'))).forEach(file => error('RTL', name(file), 1, 'no -rtl.css beside it: right-to-left sites lose their mirrored styles'));
	});

	for (const path of built.filter(file => file.endsWith('.css'))) {
		postcss.parse(read(path)).walk(node => {
			const line = node.source.start.line;
			if ('atrule' === node.type && 'import' === node.name && /https?:|url\(\s*['"]?\/\//.test(node.params)) error('REM-1', name(path), line, `loads ${node.params}`);
			if ('decl' === node.type && /url\(\s*['"]?(https?:)?\/\//.test(node.value)) error('REM-3', name(path), line, `loads ${node.value.slice(0, 80)}`);
			if ('rule' !== node.type || 'atrule' === node.parent.type && /keyframes$/.test(node.parent.name) || 'rule' === node.parent.type) return;
			node.selectors.forEach(selector => {
				if (proSelectors.test(selector)) error('TRL-4', name(path), line, `lock or upsell style ${selector}`);
				// Only tags, no class or id: it would style the whole page.
				if (!/[.#[&]|:where|:is|:host|::/.test(selector) && ':root' !== selector) error('STD-7', name(path), line, `"${selector}" reaches elements outside the plugin`);
			});
		});
	}

	for (const path of built.filter(file => file.endsWith('.js'))) {
		const code = read(path);
		visit(parseJs(path), node => checkTranslation(node, path, true));
		eachMatch(code, /\bproValues\b|\bisPremium\b|__premium_only|labelPro|bplProIdentifier/, ([word], line) => error('TRL-4', name(path), line, `Pro leftover: ${word}`));
		checkPluginInstall(code, path);
	}

	// The translation file has every text of the build.
	if (pot) {
		const known = new Set([...pot.matchAll(/^msgid(?:_plural)? ((?:".*"\n?)+)/gm)].map(([, lines]) => lines.trim().split('\n').map(line => JSON.parse(line.replace(/\t/g, '\\t'))).join('')));
		const missing = [...texts].filter(text => text && !known.has(text));
		missing.slice(0, 10).forEach(text => error('STD-4', `languages/${domain}.pot`, 1, `the text "${text.slice(0, 70)}" is missing: run npm run i18n`));
		if (missing.length > 10) error('STD-4', `languages/${domain}.pot`, 1, `${missing.length - 10} more texts are missing`);
	}
}

// A brand name or a sample can be right without __(), so these are for a person to look at. One word in small letters is
// the name of a setting, not a text.
const untranslated = notTranslated.filter(([, , text]) => !/^([a-z]\w*|https?:\S*|[\d.]+[a-z%].*)$/.test(text));
untranslated.slice(0, 40).forEach(([path, line, text]) => warning('STD-4', name(path), line, `"${text.replace(/\s+/g, ' ').slice(0, 60)}" has no __()`));
if (untranslated.length > 40) warning('STD-4', 'src', 1, `${untranslated.length - 40} more texts without __()`);

// ---------------------------------------------------------------------------------------------- result

const order = { error: 0, warning: 1 };
findings.sort((a, b) => order[a.level] - order[b.level] || a.rule.localeCompare(b.rule) || a.path.localeCompare(b.path) || a.line - b.line);
findings.forEach(({ level, rule, path, line, message }) => console.log(`${level.padEnd(7)} ${rule.padEnd(7)} ${path}:${line}  ${message}`));

// On GitHub: the full list on the page of the run, and the first errors (it shows ten) beside the code.
if (process.env.GITHUB_STEP_SUMMARY) {
	const cell = (text) => String(text).replace(/[|\n<]/g, ' ');
	appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### WordPress.org checks\n\n${findings.length ? '| | Rule | Where | What |\n|---|---|---|---|\n' : 'Nothing found.'}${findings.map(({ level, rule, path, line, message }) => `| ${level} | ${rule} | \`${path}:${line}\` | ${cell(message)} |\n`).join('')}\n`);
	findings.filter(({ level }) => 'error' === level).slice(0, 10).forEach(({ rule, path, line, message }) => console.log(`::error file=${path},line=${line},title=${rule}::${message.replace(/%/g, '%25').replace(/\n/g, ' ')}`));
}
const errors = findings.filter(({ level }) => 'error' === level).length;
console.log(`\n${header('Plugin Name')} ${version}: ${errors} errors, ${findings.length - errors} warnings (${ownPhp.length} PHP, ${ownJs.length} JS, ${blocks.length} blocks${dist ? ', release files' : ', source only: add --dist for the release files'})`);
process.exitCode = errors ? 1 : 0;
