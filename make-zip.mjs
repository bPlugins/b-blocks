// Makes the release zip: b-blocks-<version>.zip, with every file inside one b-blocks/ folder.
//
// WordPress replaces an installed plugin from an uploaded zip ("Replace current with uploaded") only when the zip
// holds exactly one folder named like the plugin's. Files at the zip's root install as a second copy in
// b-blocks-<random>/, which next to a bBlocks older than 2.2.0 stops the site with a fatal error.
//
// Runs on macOS and Windows 10+, which both have bsdtar as `tar` (-s adds the folder, -a picks zip from the name).
// GitHub releases are made by .github/workflows/release.yml, which keeps its own copy of this file list.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const slug = 'b-blocks';
const files = [
	'assets', 'build', 'includes', 'languages', 'vendor', 'src',
	'index.php', 'plugin.php', 'uninstall.php', 'readme.txt', 'changelog.txt',
	'package.json', 'package-lock.json', 'webpack.config.js', 'babel.config.js', 'composer.json', 'composer.lock',
];

const unusedRtl = [
	'index', 'admin-dashboard', 'script', 'template-library',
	'cursor/cursor', 'cursor/settings', 'b-blocks-ai/content-generate-ai', 'image-gallery/swiper-lazy',
].map( ( name ) => `build/${ name }-rtl.css` );

// Not loaded by anything: the build's own POT (languages/b-blocks.pot holds every string, JS too) and the empty
// script.js of the style-only `script` entry (its script.css is loaded).
const unused = [ 'languages/b-blocks-js.pot', 'build/script.js', 'build/script.asset.php' ];

const version = readFileSync( 'plugin.php', 'utf8' ).match( /^\s*\*\s*Version:\s*(\S+)/m )[ 1 ];
const zip = `${ slug }-${ version }.zip`;

rmSync( zip, { force: true } );
execFileSync(
	// On Windows, Windows' own bsdtar: in Git Bash, 'tar' can be GNU tar, which writes a tar archive named .zip.
	'win32' === process.platform ? join( process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe' ) : 'tar',
	[
		'-a', '-c', '-f', zip,
		'-s', `,^,${ slug }/,`,
		'--exclude=*.map', '--exclude=.DS_Store', '--exclude=vendor/enshrined/svg-sanitize/src/svg-scanner.php',
		// RTL copies no handle loads (the per-block *-rtl.css files of block.json styles are used and stay).
		...[ ...unusedRtl, ...unused ].map( ( file ) => `--exclude=${ file }` ),
		...files,
	],
	// COPYFILE_DISABLE: no macOS ._ metadata files in the zip.
	{ stdio: 'inherit', env: { ...process.env, COPYFILE_DISABLE: '1' } }
);

console.log( `${ zip }: everything inside ${ slug }/` );
