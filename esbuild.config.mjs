import esbuild from 'esbuild';
import process from 'process';
import { builtinModules } from 'node:module';
import { existsSync } from 'node:fs';
import { sassPlugin } from 'esbuild-sass-plugin';
import { cp, readFile } from 'node:fs/promises';

if (existsSync('.env')) process.loadEnvFile();

const getBanner = async () => {
	const manifest = JSON.parse(await readFile('./manifest.json', 'utf-8'));
	return `/** 
 * Simple Banner v${manifest.version}
 * @author ${manifest.author}
 * @url ${manifest.authorUrl}
 */`;
};
const prod = (process.argv[2] === 'production');
const vaultCopy = {
	name: 'vault-copy',
	setup(build) {
		build.onEnd(async ({ errors }) => {
			const destination = process.env.VAULT_PLUGIN_PATH;
			if (!destination || errors.length) return;
			await Promise.all([
				cp('manifest.json', `${destination}/manifest.json`),
				cp('dist/main.js', `${destination}/main.js`),
				cp('dist/styles.css', `${destination}/styles.css`),
			]);
		});
	},
};

const options = {
	banner: {
		js: await getBanner(),
	},
	entryPoints: [
		'src/main.ts',
		'src/styles.scss',
	],
	bundle: true,
	external: [
		'obsidian',
		'electron',
		'@codemirror/autocomplete',
		'@codemirror/collab',
		'@codemirror/commands',
		'@codemirror/language',
		'@codemirror/lint',
		'@codemirror/search',
		'@codemirror/state',
		'@codemirror/view',
		'@lezer/common',
		'@lezer/highlight',
		'@lezer/lr',
		...builtinModules,
	],
	format: 'cjs',
	target: 'es2018',
	logLevel: 'info',
	sourcemap: prod ? false : 'inline',
	treeShaking: true,
	outdir: 'dist',
	plugins: [sassPlugin(), vaultCopy],
	minify: prod,
};

if (prod) {
	await esbuild.build(options);
} else {
	const context = await esbuild.context(options);
	await context.watch();
}
