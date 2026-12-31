/* eslint-env node */
/**
 * Fixes for bpl-tools v3.2.1 (the version named in readme.txt), made while webpack reads its files (webpack.config.js).
 * The bpl-tools folder itself is not changed, so this plugin builds from the public tag.
 *
 * Each fix has the text to `find` and what to `put` there. `never` must not be in the file afterwards: when it is,
 * bpl-tools has changed and the build stops here, so a fix is never lost without notice.
 *
 * The newest v3.2.1 does some of these itself (device names, brackets that are not closed): there `find` matches nothing.
 * Such a fix stays for an older copy of v3.2.1.
 */

// Buttons that show only an icon: a name for screen readers, which also shows when the mouse is over the button.
const resetButton = { find: /<Button icon='image-rotate'/g, put: "<Button icon='image-rotate' label={__('Reset')}", never: "'image-rotate' c" };
const editButton = { find: /<Button icon='(edit|admin-customizer)'/g, put: "<Button icon='edit' label={__('Edit')}", never: "<Button icon='edit' onClick" };
const linkButton = isLinked => ({ find: "<button className={`bplBoxControlLinkButton", put: `<button type='button' aria-label={${isLinked} ? __('Unlink sides') : __('Link sides')} title={${isLinked} ? __('Unlink sides') : __('Link sides')} className={\`bplBoxControlLinkButton`, never: "<button className={`bplBoxControlLinkButton" });
const boxResetButton = { find: "<button className='bplBoxControlLinkButton'", put: "<button type='button' aria-label={__('Reset')} title={__('Reset')} className='bplBoxControlLinkButton'", never: "<button className='bplBoxControlLinkButton'" };

const fixes = {
	'Components/Background/Background.js': [resetButton, editButton],
	'Components/SeparatorControl/SeparatorControl.js': [resetButton, editButton],
	'Components/ShadowControl/ShadowControl.js': [resetButton, editButton],
	'Components/ColorsControl/ColorsControl.js': [editButton],
	'Components/CustomPopover/CustomPopover.js': [{ ...resetButton, never: "'image-rotate' onClick" }],
	'Components/Typography/Typography.js': [
		resetButton,
		{ find: "<Button icon='admin-customizer'", put: "<Button icon='admin-customizer' label={__('Edit')}", never: "'admin-customizer' onClick" },
	],
	'Components/SolidBackground/SolidBackground.js': [
		{ find: "aria-expanded={isOpen} icon='edit' />", put: "aria-expanded={isOpen} icon='edit' label={__('Edit')} />", never: "icon='edit' />" },
	],
	'Components/IconLibrary/IconLibrary.js': [
		{ find: "onClick={() => setIsOpen(true)} icon='edit' />", put: "onClick={() => setIsOpen(true)} icon='edit' label={__('Edit')} />", never: "icon='edit' />" },
		{ find: "icon='trash' />", put: "icon='trash' label={__('Remove')} />", never: "icon='trash' />" },
	],
	'Components/ColorControl/ColorControl.js': [
		{ find: 'themeColors.map(({ color })', put: 'themeColors.map(({ color, name })', never: '(({ color })' },
		{ find: "className='bPlColorButton' aria-expanded={isOpen}", put: "className='bPlColorButton' aria-label={name || color}", never: "className='bPlColorButton' aria-expanded" },
		{ find: /className='bPlColorButton' onClick=\{onToggle\}/g, put: "className='bPlColorButton' aria-label={label || __('Color')} onClick={onToggle}", never: "className='bPlColorButton' onClick" },
	],
	'Components/BoxControl/BoxControl.js': [
		linkButton('link'),
		boxResetButton,
	],
	'Components/Deprecated/BorderControl/BorderControl.js': [resetButton, editButton, linkButton('radiusLinked'), boxResetButton],
	'Components/Deprecated/ShadowControl/ShadowControl.js': [resetButton, editButton],
	'Components/Deprecated/SpaceControl/SpaceControl.js': [resetButton],
	'Components/MediaControl/MediaControl.js': [
		{ find: "icon={'upload'}></Button>", put: "icon='upload' label={__('Upload')} />", never: "icon={'upload'}" },
		{ find: "render={({ open }) => <Button className='button button-primary' onClick={open}>", put: "render={({ open }) => <Button className='button button-primary' label={__('Upload')} onClick={open}>", never: "'button button-primary' onClick={open}>" },
		{ find: 'type a image URL', put: 'type an image URL', never: 'a image URL' },
	],
	// The names of the devices, translated. The English name stays the value for the editor's preview.
	'Components/Device/Device.js': [
		{ find: /\{ label: '(Desktop|Tablet|Mobile)', name/g, put: (match, name) => `{ label: __('${name}'), value: '${name}', name`, never: "{ label: '" },
		{ find: 'setDevice(targetDevice.label)', put: 'setDevice(targetDevice.value)', never: 'targetDevice.label' },
	],
	'Components/Deprecated/BDevice/BDevice.js': [
		{ find: /title=\{(device|value)\[0\]\.toUpperCase\(\) \+ \1\.slice\(1\)\}/g, put: (match, name) => `title={{ desktop: __('Desktop'), tablet: __('Tablet'), mobile: __('Mobile') }[${name}]}`, never: 'toUpperCase' },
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
		{ find: /\s*\/\/ Sanitize from a File object \/ URL\s*async sanitizeFile\(file\) \{[\s\S]*?\n\t\}/, put: '', never: 'async sanitizeFile' },
	],

	// Custom CSS (Advanced) of one block may style others on the page, as before: saved pages and templates use that. Only
	// users allowed to post unfiltered HTML can save it (RegisterBlocks.php).
	'Advanced/generateCSS.js': [
		{ find: 'scopeCSS(sanitizeCustomCSS(css), id, ownScope, inCanvas)', put: 'sanitizeCustomCSS(css)', never: 'scopeCSS(sanitizeCustomCSS' },
	],

	// Template Library: this plugin lists only free templates, so it has no Free / Pro filter and no link to a pricing page.
	'TemplateLibrary/Components/Templates.js': [
		{ find: '!!canImport(item)', put: 'true', never: 'canImport(item)' },
		{ find: /\{\/\* Import is a real button[^*]*\*\/\}\s*\{hasAccess \?\s*(<button className=\{`templateImportBtn[\s\S]*?<\/button>) :\s*<a className='templateImportBtn toPricing'[\s\S]*?<\/a>\}/, put: '$1', never: 'Get Access' },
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
};

// Appearance → Widgets has no core/editor store: without these the block shows an error there.
const everyFile = [
	{ find: "const { getDeviceType } = select('core/editor');", put: "const { getDeviceType = () => 'Desktop' } = select('core/editor') || {};", never: "} = select('core/editor');" },
	{ find: "select('core/editor').getCurrentPostType()", put: "select('core/editor')?.getCurrentPostType?.()", never: "select('core/editor').get" },
];

module.exports = function (source) {
	const file = this.resourcePath.replace(/\\/g, '/').split('/bpl-tools/').pop();

	const code = [...(fixes[file] || []), ...everyFile].reduce((code, { find, put, never }) => {
		const fixed = code.replace(find, 'function' === typeof put ? put : (match, part) => '$1' === put ? part : put);
		if (fixed.includes(never)) {
			throw new Error(`src/bplToolsFixes.js: bpl-tools/${file} has changed, check the fix for: ${never}`);
		}
		return fixed;
	}, source);

	// Some files have no translated text of their own.
	return /\b__\(/.test(code) && !code.includes("'@wordpress/i18n'") ? `import { __ } from '@wordpress/i18n';\n${code}` : code;
};
