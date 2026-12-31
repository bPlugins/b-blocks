/* eslint-env node */
/**
 * The class names of bpl-tools (bPlPanelBody, bPlMT10) are the same in every plugin that uses it, so its styles in one
 * plugin would also change the panels of another. While webpack reads the scripts and styles, they become this plugin's
 * own: bBlocksUiPanelBody, bBlocksUiMT10. The few that start with bpl (bplItemTitle) too, and data-bpl-… on the page
 * becomes data-bblocks-…. The sources keep the short names.
 *
 * bPl-navigation stays: it is saved in posts (Navigation block).
 */
const rename = text => text.replace(/\b(?:bPl(?=[A-Z]|-(?!navigation\b))|bpl(?=[A-Z]))/g, 'bBlocksUi').replace(/\bdata-bpl-/g, 'data-bblocks-');

module.exports = function (source) {
	return rename(source);
};
module.exports.rename = rename;
