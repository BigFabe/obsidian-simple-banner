import { MarkdownView, Notice, Plugin, TFile } from 'obsidian';
import { SimpleBannerSettings } from './types/interfaces';
import { CSSClasses } from './types/enums';
import Settings from './settings/settings';
import { loadSettings } from './settings/migrator';
import { cssVariables } from './utils/domutils';
import Parse, { mediaProperty, propertyText } from './utils/parse';
import { getBanner, isVideo, updateBanner } from './feature/banner';
import { updateIcon } from './feature/icon';
import { setTime, updateDatetime } from './feature/datetime';

const SCROLLERS = [
	':scope > .markdown-source-view.mod-cm6 > .cm-editor > .cm-scroller',
	':scope > .markdown-reading-view > .markdown-preview-view',
].join(', ');

interface BannerState {
	path: string;
	image: string;
	icon: string;
	datetime: string;
	url: string;
	banners: HTMLElement[];
	clocks: HTMLTimeElement[];
	video?: Promise<boolean>;
}

export default class SimpleBanner extends Plugin {
	settings!: SimpleBannerSettings;
	private parser!: Parse;
	private views = new Map<MarkdownView, BannerState>();
	private interval?: number;

	private get deviceSettings() {
		return this.settings[Settings.currentDevice];
	}

	async onload() {
		this.settings = loadSettings(await this.loadData());
		this.parser = new Parse(this.app);
		this.addSettingTab(new Settings(this.app, this));

		const { workspace, metadataCache } = this.app;
		workspace.onLayoutReady(() => {
			this.registerEvent(workspace.on('layout-change', () => this.refresh()));
			this.registerEvent(workspace.on('file-open', () => this.refresh()));
			this.registerEvent(metadataCache.on('changed', file => this.refresh(file)));
			this.refresh();
		});
	}

	onunload() {
		for (const view of this.views.keys()) this.remove(view);
		this.updateTimer();
	}

	async saveSettings() {
		this.refresh(undefined, true);
		try {
			await this.saveData(this.settings);
		} catch {
			new Notice('Could not save banner settings.');
		}
	}

	private refresh(file?: TFile, force = false) {
		const open = new Set<MarkdownView>();
		this.app.workspace.iterateAllLeaves(leaf => {
			const view = leaf.view;
			if (!(view instanceof MarkdownView)) return;
			open.add(view);
			if (!file || file === view.file) this.update(view, force);
		});
		for (const view of this.views.keys()) {
			if (!open.has(view)) this.remove(view);
		}
		this.updateTimer();
	}

	private update(view: MarkdownView, force: boolean) {
		const { file, contentEl } = view;
		const settings = this.deviceSettings;
		if (!file) return this.remove(view);

		const props = this.settings.properties;
		const frontmatter = this.app.metadataCache.getFileCache(file)?.frontmatter;
		if (!frontmatter) return this.remove(view);

		const previous = this.views.get(view);
		const sameNote = previous?.path === file.path;
		const image = settings.bannerEnabled
			? mediaProperty(frontmatter[props.image], sameNote ? previous.image : undefined) : '';
		const icon = settings.iconEnabled && (image || settings.iconWithoutBanner)
			? mediaProperty(frontmatter[props.icon], sameNote ? previous.icon : undefined) : '';
		const autohide = props.autohide && (Boolean(image) || props.autohideWithoutBanner);
		if (!image && !icon && !autohide) return this.remove(view);

		const dateValue: unknown = frontmatter[props.datetime];
		const datetime = settings.datetimeEnabled && image
			? (dateValue === true ? 'now' : propertyText(dateValue)) : '';
		const containers = image || icon ? Array.from(contentEl.querySelectorAll<HTMLElement>(SCROLLERS)) : [];
		if (!force && sameNote && previous.image === image &&
			previous.icon === icon && previous.datetime === datetime &&
			previous.banners.length === containers.length &&
			containers.every((el, index) => previous.banners[index].parentElement === el)) {
			return;
		}

		const options = image ? this.parser.link(image, file.path) : null;
		if (image && !options) return this.remove(view);
		const iconData = this.parser.icon(icon, file.path);
		const renderHeader = options || iconData;
		if (!renderHeader && !autohide) return this.remove(view);
		const url = options?.url ?? '';
		for (const banner of previous?.banners ?? []) {
			if (!renderHeader || previous?.url !== url || !containers.some(el => el === banner.parentElement)) {
				banner.remove();
			}
		}

		const state: BannerState = {
			path: file.path, image, icon, datetime,
			url,
			banners: renderHeader ? containers.map(getBanner) : [],
			clocks: [],
			video: url ? (previous?.url === url ? previous.video : isVideo(url)) : undefined,
		};
		this.views.set(view, state);
		contentEl.dataset.sb = options ? 'banner' : iconData ? 'icon' : 'properties';
		contentEl.toggleClass(CSSClasses.Autohide, autohide);
		contentEl.setCssProps(cssVariables(settings));

		for (const banner of state.banners) {
			banner.toggleClass(CSSClasses.Static, !settings.bannerAnimation);
			banner.toggleClass('sb-readable-width', settings.bannerReadableWidth);
			updateIcon(banner, iconData, settings.iconSize);
			if (!options) continue;
			const clock = updateDatetime(banner, datetime, settings);
			if (clock) state.clocks.push(clock);
		}

		if (!options || !state.video) return;
		void state.video.then(video => {
			// A slow media response may arrive after a tab switch or plugin unload.
			if (this.views.get(view) !== state || view.file !== file) return;
			for (const banner of state.banners) updateBanner(banner, options, video);
		});
	}

	private remove(view: MarkdownView) {
		const state = this.views.get(view);
		if (!state) return;
		for (const banner of state.banners) banner.remove();
		this.views.delete(view);
		const { contentEl } = view;
		delete contentEl.dataset.sb;
		contentEl.removeClass(CSSClasses.Autohide);
		for (const key of Object.keys(cssVariables(this.deviceSettings))) {
			contentEl.style.removeProperty(key);
		}
	}

	private updateTimer() {
		const win = this.app.workspace.rootSplit.win;
		const running = Array.from(this.views.values()).some(state => state.clocks.length);
		if (running && this.interval === undefined) {
			this.interval = win.setInterval(() => {
				for (const state of this.views.values()) {
					for (const clock of state.clocks) setTime(clock, this.deviceSettings);
				}
			}, 1000);
		} else if (!running && this.interval !== undefined) {
			win.clearInterval(this.interval);
			this.interval = undefined;
		}
	}
}
