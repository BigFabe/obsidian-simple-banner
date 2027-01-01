# Contributing to Simple Banner

For bug reports, include the Obsidian version, platform, theme, view mode and steps to reproduce. A short example note with private details removed helps with layout and link issues.

## Local development

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run lint
npm run build
```

The build produces `dist/main.js` and `dist/styles.css`. Copy both files and the root `manifest.json` into `<vault>/.obsidian/plugins/simple-banner/`.

For automatic copying, copy `.env.dist` to `.env` and set `VAULT_PLUGIN_PATH` to that plugin directory. Both `npm run build` and `npm run dev` overwrite the three plugin files there. The development command watches for changes.

Keep pull requests focused and describe any visible changes or changes to existing notes and settings.
