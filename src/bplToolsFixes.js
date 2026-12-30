/* eslint-env node */
/**
 * Fixes for bpl-tools v3.2.1 (the version named in readme.txt), made while webpack reads its files (webpack.config.js).
 * The bpl-tools folder itself is not changed, so this plugin builds from the public tag.
 *
 * Each fix has the text to `find` and what to `put` there. `never` must not be in the file afterwards: when it is,
 * bpl-tools has changed and the build stops here, so a fix is never lost without notice.
 */
const fixes = {
	// The editor of an image background: a saved value could end the CSS rule and add its own.
	'utils/getCSS.js': [
		{ find: "`background-position: ${'custom' === position ? `${xPosition} ${yPosition}` : position};`", put: "isValidCSS('background-position', 'custom' === position ? `${xPosition} ${yPosition}` : position)", never: 'background-position: ${\'custom\'' },
		{ find: '`background-attachment: ${attachment};`', put: "isValidCSS('background-attachment', attachment)", never: 'background-attachment: ${' },
		{ find: '`background-repeat: ${repeat};`', put: "isValidCSS('background-repeat', repeat)", never: 'background-repeat: ${' },
		{ find: "`background-size: ${'custom' === size ? `${customSize} auto` : size};`", put: "isValidCSS('background-size', 'custom' === size ? `${customSize} auto` : size)", never: 'background-size: ${' },
	],

	// A value with a bracket or quote that is not closed would take the CSS after it along: it is dropped.
	'utils/common.js': [
		{
			find: /return cssLoadsResource\(clean\) \? '' : clean;\s*\}/,
			put: `return cssLoadsResource(clean) || !isClosed(clean) ? '' : clean;
}

const isClosed = css => {
	const open = [];
	let quote = '';
	for (const char of css) {
		if (quote) {
			quote = quote === char ? '' : quote;
		} else if ('"' === char || "'" === char) {
			quote = char;
		} else if ('(' === char || '[' === char) {
			open.push('(' === char ? ')' : ']');
		} else if ((')' === char || ']' === char) && open.pop() !== char) {
			return false;
		}
	}
	return !quote && !open.length;
};`,
			never: "cssLoadsResource(clean) ? ''",
		},
		// Not used here: every SVG goes through sanitize().
		{ find: /\s*\/\/ Sanitize from a File object \/ URL\s*async sanitizeFile\(file\) \{[\s\S]*?\n\t\}/, put: '', never: 'sanitizeFile' },
	],

	// Template Library: this plugin lists only free templates, so it has no Free / Pro filter and no link to a pricing page.
	'TemplateLibrary/Components/Templates.js': [
		{ find: '!!canImport(item)', put: 'true', never: 'canImport(item)' },
		{ find: ' : hasAccess ? <>', put: ' : <>', never: ': hasAccess ? <>' },
		{ find: /<\/> : <>\s*\{crownIcon\}\s*\{__\('Get Access'\)\}\s*<\/>\}/, put: '</>}', never: 'Get Access' },
	],
	'TemplateLibrary/Components/Sidebar.js': [
		{ find: /const accessFilters = \[[\s\S]*?\];/, put: '', never: 'const accessFilters' },
		{ find: /\{hasPro && <div className='sidebarAccess'>[\s\S]*?<\/div>\}/, put: '', never: 'sidebarAccess' },
	],
	// The same two parts, in a bpl-tools where they have a file of their own (after v3.2.1).
	'TemplateLibrary/Components/AccessButton.js': [
		{ find: /[\s\S]+/, put: 'export default () => null;', never: 'Get Access' },
	],
	'TemplateLibrary/Components/AccessFilters.js': [
		{ find: /[\s\S]+/, put: 'export default () => null;', never: 'sidebarAccess' },
	],
	// An info icon for "Only an administrator can connect": a padlock reads as a locked feature.
	'TemplateLibrary/Components/Consent.js': [
		{ find: /<rect x='4' y='11'[^>]*\/><path d='M8 11V7[^>]*\/>/, put: "<circle cx='12' cy='12' r='9' /><path d='M12 11v5M12 8h.01' />", never: 'M8 11V7' },
	],
	// WordPress warns about a button in the editor's toolbar without this attribute.
	'TemplateLibrary/index.js': [
		{ find: "<button className='bPlTemplatesButton' onClick", put: "<button className='bPlTemplatesButton' data-toolbar-item='true' onClick", never: "'bPlTemplatesButton' onClick" },
	],
	// Pricing page, "Secure checkout": a card in place of the padlock.
	'Admin/Pricing/index.js': [
		{ find: 'icon: lockIcon', put: "icon: <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round'><rect x='2' y='5' width='20' height='14' rx='2' /><path d='M2 10h20M6 15h4' /></svg>", never: 'icon: lockIcon' },
	],
};

// Appearance → Widgets has no core/editor store: without these the block shows an error there.
const everyFile = [
	{ find: "const { getDeviceType } = select('core/editor');", put: "const { getDeviceType = () => 'Desktop' } = select('core/editor') || {};", never: "} = select('core/editor');" },
	{ find: "select('core/editor').getCurrentPostType()", put: "select('core/editor')?.getCurrentPostType?.()", never: "select('core/editor').get" },
];

module.exports = function (source) {
	const file = this.resourcePath.replace(/\\/g, '/').split('/bpl-tools/').pop();

	return [...(fixes[file] || []), ...everyFile].reduce((code, { find, put, never }) => {
		const fixed = code.replace(find, () => put);
		if (fixed.includes(never)) {
			throw new Error(`src/bplToolsFixes.js: bpl-tools/${file} has changed, check the fix for: ${never}`);
		}
		return fixed;
	}, source);
};
