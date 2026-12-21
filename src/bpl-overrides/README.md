# bpl-tools overrides

bBlocks is built against the public bpl-tools tag **v3.1.2**, used as it is
(https://github.com/bPlugins/bpl-tools/tree/v3.1.2). The few changes bBlocks needs in it live here, in this
plugin's own repository, instead of in a bpl-tools release.

## How it works

`webpack.config.js` (class `BplOverrides`) checks every module the build resolves. When the resolved file is
`../bpl-tools/<path>` and `src/bpl-overrides/<path>` exists, the build uses the file here instead. The swap also
moves the module's folder, so relative imports inside a copy are written to point back at `../bpl-tools/`
(for example `../../../../bpl-tools/TemplateLibrary/Components/Modal`).

`manifest.json` holds the sha256 of each upstream v3.1.2 file. If a bpl-tools checkout no longer matches it, the
build prints a warning for that file: compare the two and port the change, or delete the override once bpl-tools
has the fix. Regenerate the manifest after adding an override.

Each file starts with a comment naming its upstream path and why it exists.

## Files

| File here | Upstream (v3.1.2) | Why | Change |
| --- | --- | --- | --- |
| `utils/getCSS.js` | `utils/getCSS.js` | Regression in v3.1.2 | v3.1.2 already sanitizes every value (the reason for the v3.1.1 override), but its overlay z-index turns `0` into `-1` (`isExist(0)` is false). The override keeps v3.1.2's code and writes `0` for a z-index of `0`; its `hasOwnProperty` calls go through `Object.prototype` (ESLint checks `src/`). Imports point back at bpl-tools. |
| `Advanced/generateCSS.js` | `Advanced/generateCSS.js` | Free plugin (TRL-1) | The free Advanced panel has no Motion, Floating, Position, Transform, Mask or video background, and the free build no longer applies saved values of those sections either (Pro keeps them). `animationFn` no longer starts AOS: `assets/js/bblocks-reveal.js` plays the entrance effect. Imports point back at bpl-tools. |
| `TemplateLibrary/index.js` | `TemplateLibrary/index.js` | Free plugin (TRL-4) | No `pricingUrl`; imports point back at bpl-tools. |
| `TemplateLibrary/Components/Sidebar.js` | `TemplateLibrary/Components/Sidebar.js` | Free plugin (TRL-4) | No Free/Pro access filter. |
| `TemplateLibrary/Components/Templates.js` | `TemplateLibrary/Components/Templates.js` | Free plugin (TRL-4) | No Pro badge, no "Get Access" button, no Pro filter: the library lists only templates this plugin can import, and every one has an Import button. Preview and thumbnail URLs go through `sanitizeURL`. |
| `TemplateLibrary/style.scss` | `TemplateLibrary/style.scss` | Free plugin (TRL-4) | No Pro badge or access-filter styles (v3.1.2's `bPlTemplatesSlideUp` keyframe kept). |
| `Components/Notice/index.js` | `Components/Notice/index.js` | Free plugin (TRL-4) | No `premium` status (nothing in bBlocks uses it). |
| `Components/Notice/style.scss` | `Components/Notice/style.scss` | Free plugin (TRL-4) | No `.bPlNotice.premium` rules. |
| `Components/Utility/BBlocksAds.js` | `Components/Utility/BBlocksAds.js` | Self-promotion in the plugin it promotes | Renders nothing and has no text. No block uses it, but `Components/index.js` re-exports it, so its "Need more block like this?" line reached the translation template. |
| `Components/style.scss` | `Components/style.scss` | Editor CSS leaking to other blocks (review E3) | The full-width canvas rules apply only when the page has a bBlocks block, the full-align rules only to `[data-type^='b-blocks/']`, and the `.mt10`-style utilities and `.has-icon .dashicon` rule only inside bPl/bBlocks markup or a bPl sidebar panel. Inside bBlocks they give the same CSS. |
| `Components/SolidBackground/SolidBackground.js` | `Components/SolidBackground/SolidBackground.js` | Generic class names (review E3) | `panel-custom-color-control-container`, `panel-custom-tab`, `custom-single-tab` become `bPlSolidBgContainer`, `bPlSolidBgTab`, `bPlSolidBgSingleTab`; imports point back at bpl-tools. |
| `Components/SolidBackground/style.css` | `Components/SolidBackground/style.css` | Generic class names (review E3) | Same renames as the component. |

## Removed with v3.1.2

v3.1.2 has these changes itself, so their overrides were deleted: `Advanced/style.js` (AOS guard),
`Admin/Blocks/style.scss` (the Pro badge moved to `Admin/Blocks/pro.scss`, which the free build does not import) and
`Components/IconLibrary/IconLibrary.scss` (prefixed keyframe).

## Removing an override

When a bpl-tools release contains the same change: point `readme.txt` (Source Code) and the CI workflows at that
tag, delete the file here and its line in `manifest.json`, and build. The warning list should be empty.
