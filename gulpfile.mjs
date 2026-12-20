import { readFileSync } from 'node:fs';
import { deleteAsync } from 'del';
import gulp from 'gulp';
import fsDeploy from 'gulp-freemius-deploy';

// The zip that make-zip.mjs makes (npm run zip): b-blocks-<version>.zip.
const version = readFileSync('plugin.php', 'utf8').match(/^\s*\*\s*Version:\s*(\S+)/m)[1];
const zipName = `b-blocks-${version}.zip`;

gulp.task('clean', async () => await deleteAsync(['b-blocks.zip', 'b-blocks-*.zip', 'build/*', 'languages/*']));

fsDeploy(gulp, {
	developer_id: process.env.DEV_ID,
	plugin_id: process.env.P_ID,
	public_key: process.env.PK,
	secret_key: process.env.SK,
	zip_name: zipName,
	zip_path: '/',
	add_contributor: false
});