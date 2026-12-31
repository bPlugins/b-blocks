# bBlocks

**76 blocks, patterns and layout controls for the WordPress block editor.**

[![WordPress 6.7+](https://img.shields.io/badge/WordPress-6.7%2B-21759b)](https://wordpress.org/plugins/b-blocks/)
[![PHP 7.4+](https://img.shields.io/badge/PHP-7.4%2B-777bb4)](https://www.php.net/)
[![License: GPL v3 or later](https://img.shields.io/badge/License-GPLv3%2B-blue)](https://www.gnu.org/licenses/gpl-3.0.html)

[WordPress.org](https://wordpress.org/plugins/b-blocks/) · [Website](https://bblockswp.com/) · [Documentation](https://bblockswp.com/docs/) · [Demo](https://bblockswp.com/#demos) · [Support forum](https://wordpress.org/support/plugin/b-blocks/)

bBlocks adds layout, content, media and interactive blocks to the native WordPress editor, with patterns and a template library, so you can build landing pages, blogs, portfolios or a whole site without a separate page builder. Each block loads its scripts and styles only on the pages that use it.

This repository holds the plugin's full source code. The released plugin is published on [WordPress.org](https://wordpress.org/plugins/b-blocks/).

## Contents

- [Features](#features)
- [Blocks](#blocks)
- [Requirements](#requirements)
- [Installation](#installation)
- [Privacy and external services](#privacy-and-external-services)
- [Development](#development)
- [Releases](#releases)
- [Third-party libraries](#third-party-libraries)
- [Security](#security)
- [Support](#support)
- [License](#license)

## Features

- **76 blocks** for layout, content, media, posts, forms and WooCommerce. Any block can be turned off in the bBlocks dashboard.
- **Full styling controls** on every block: typography, spacing, colors, borders and visibility per device.
- **Presets and templates**: many blocks include layout presets, and the Template Library adds ready-made patterns and pages.
- **Icons**: Font Awesome, Bootstrap and custom icons.
- **Works with any theme**: classic and block themes, core blocks, synced patterns and template parts.
- **Privacy by default**: nothing is loaded from another server until you use or turn on the feature that needs it.

## Blocks

| Group | Blocks |
|---|---|
| Layout | Row Columns, Container, Section Heading, Hero Section, Media & Text Section, Shape Divider, Divider, Emoji Stack Separator, Off-Canvas Drawer, bBlocks Navigation, Breadcrumb, Table of Contents, Scroll To Top |
| Content | Accordion, Advanced Tabs, Toggle Content, Expand Content, List, Blockquote, Alert, Info Box, Icon Box, Feature Boxes, Flip Boxes, Cards, Services, Team Members, Testimonials, Process Steps, Timeline, Interactive Checklist, Table, Comparison Table, Pricing Table, Price Lists, Star Rating, HTML |
| Text and animation | Animated Text, Dual Color Heading, Text Path, SVG Draw, News Ticker, Countdown, Counters, Skill Bar, Infographic |
| Media | Advanced Image, Image Gallery, Image Comparison, Image Scroller, GIF Image, Video, Audio Player, Lottie Player, 3D Viewer, Slider, Carousel, Document Library |
| Posts and data | Posts, Chart, QR Code |
| Buttons, forms and social | Button, Button Group, Form (contact, newsletter, login and registration), Mail To, Social Share, WhatsApp Chat, Facebook Page, Facebook Embed, Instagram Feed |
| WooCommerce | Product Grid, Product Images, Product Price, Product Rating, Product Details, Add to Cart (requires WooCommerce) |

Demos and settings for each block are on [bblockswp.com](https://bblockswp.com/).

## Requirements

- WordPress 6.7 or later
- PHP 7.4 or later
- WooCommerce, only for the WooCommerce blocks

## Installation

**From WordPress.org (recommended)**

1. In your dashboard, go to **Plugins → Add New**.
2. Search for **bBlocks**, then click **Install Now** and **Activate**.

**From a release zip**

1. Download `b-blocks-<version>.zip` from [Releases](https://github.com/bPlugins/b-blocks/releases).
2. Go to **Plugins → Add New → Upload Plugin**, choose the zip and click **Install Now**, then **Activate**.

**Using the blocks**

Open the block editor, click the inserter (**+**) and find the blocks in the **bBlocks** category. Each block's settings are in the right-hand sidebar.

## Privacy and external services

Installing and activating bBlocks contacts no outside server, and the plugin sends no usage data.

- **Google Fonts** and the **Template Library** stay off until an administrator turns them on in **bBlocks → Settings → Privacy & Data**.
- Other services, such as Instagram, Google reCAPTCHA or Mailchimp, are contacted only by the block or feature that uses them.
- By default, deleting the plugin keeps your settings and form entries. To remove them, turn on **Delete plugin data on uninstall** in **bBlocks → Settings → Privacy & Data** first.

The **External Services** section of [`readme.txt`](readme.txt) lists every service, when it is contacted, what it receives, and links to its terms and privacy policy.

## Development

### Repository layout

```
b-blocks/
├── plugin.php          Plugin bootstrap
├── includes/           PHP: block registration, settings, REST/AJAX handlers, dashboard
├── src/                Block and dashboard source (React / SCSS), one folder per block
├── build/              Compiled output (generated, not committed)
├── assets/             Bundled third-party libraries, fonts and images
├── languages/          Translation templates (.pot)
├── vendor/             Composer dependencies (svg-sanitize)
└── uninstall.php       Optional data removal on uninstall
```

Blocks are registered from `build/<block>/block.json`. Almost every block is a dynamic block rendered by its `render.php`, with a `view.js` script for the front end.

### Building from source

The source imports shared controls from [bpl-tools](https://github.com/bPlugins/bpl-tools), which must sit next to this folder. The `bpl-tools` version used by each release is named in the **Source Code** section of `readme.txt`.

You need Node.js 18 or later (the release builds use Node.js 22).

```bash
# 1. Put both folders side by side
git clone https://github.com/bPlugins/b-blocks.git
git clone https://github.com/bPlugins/bpl-tools.git
git -C bpl-tools checkout 4742ee8   # version 3.2.1

# 2. Install the shared components
cd bpl-tools
npm install --legacy-peer-deps

# 3. Install and build the plugin
cd ../b-blocks
npm ci
npm run build
```

The compiled files are written to `build/`. To work on the plugin inside a local WordPress site, place the `b-blocks` folder in `wp-content/plugins/` (with `bpl-tools` next to it) and run:

```bash
npm start
```

### Scripts

| Command | What it does |
|---|---|
| `npm start` | Development build that rebuilds on every change |
| `npm run build` | Production build into `build/` |
| `npm run lint` | ESLint on `src/` |
| `npm run i18n` | Regenerates `languages/b-blocks.pot` (needs [WP-CLI](https://wp-cli.org/); run it after a fresh production build) |

### Coding conventions

Changes to this repository follow these rules:

- Sanitize all input and escape all output. Check a nonce in every AJAX and REST action that changes data, and the user's capability in every admin action.
- Start every PHP file with an `ABSPATH` check.
- Use the `b-blocks` text domain for every string.
- Load scripts and styles only from the plugin folder or from WordPress itself, never from a CDN. Use the libraries WordPress ships (React, jQuery, lodash) instead of bundling them.

## Releases

Release zips are built by GitHub Actions ([`.github/workflows/release.yml`](.github/workflows/release.yml)). On every push to `main`, the workflow:

1. reads the `Version` in `plugin.php` and checks that the `Stable tag` in `readme.txt`, `B_BLOCKS_VERSION` and every `block.json` name the same one, and that `readme.txt` has its changelog entry and links to its tag;
2. builds the plugin with the `bpl-tools` version named in `readme.txt`;
3. looks for the tag of that version:
   - no tag yet: it creates the tag and the [GitHub Release](https://github.com/bPlugins/b-blocks/releases), with `b-blocks-<version>.zip`;
   - the tag exists on the pushed commit: nothing to do, the release is already there;
   - the tag exists on another commit: it stops with an error. A released version never changes, so raise the version number.

To start a new release, raise the version number and push. Pushing a version tag, or running the workflow by hand from the Actions tab, also works.

The changelog is in [`readme.txt`](readme.txt).

## Third-party libraries

bBlocks bundles open-source libraries such as Chart.js, Swiper, Plyr, model-viewer, PDF.js and DataTables. Every library is served from the plugin folder, never from a CDN. The full list with versions, licenses and source links is in the **Third-party libraries** section of [`readme.txt`](readme.txt), and each file in `assets/` starts with a license comment.

## Security

Please do not report security issues in public GitHub issues. Report them through the [Patchstack Vulnerability Disclosure Program](https://patchstack.com/database/vdp/9e5fbc32-7c9b-43f0-8095-b109c089829f). Patchstack verifies each report, assigns a CVE and notifies the developers.

## Support

- Questions and help: [WordPress.org support forum](https://wordpress.org/support/plugin/b-blocks/)
- Documentation: [bblockswp.com/docs](https://bblockswp.com/docs/)
- Bugs in the code: [GitHub issues](https://github.com/bPlugins/b-blocks/issues)

## License

bBlocks is free software, released under the [GNU General Public License v3.0 or later](https://www.gnu.org/licenses/gpl-3.0.html). Bundled libraries keep their own GPL-compatible licenses, listed in `readme.txt`.

Made by [bPlugins](https://bplugins.com/).
