import { App, Platform } from 'obsidian';
import { IconData, ImageOptions } from '../types/interfaces';
import { IconType } from '../types/enums';

const wikilink = /^!?\[\[([^\]|]+)(?:\|([^\]]*))?\]\]$/;
const markdown = /^!?\[([^\]]*)\]\((.+)\)$/;
const bareLink = /^!?<([^>]+)>$/;
const webLink = /^https?:\/\//i;

export function propertyText(value: unknown): string {
	if (typeof value === 'string') return value.trim();
	// Unquoted [[links]] in YAML are parsed as nested lists.
	if (Array.isArray(value) && value.length === 1) {
		const item: unknown = value[0];
		if (Array.isArray(item) && item.length && item.every(part => typeof part === 'string')) {
			// A comma in the display text (e.g. "10x20,repeat") splits the inner list.
			return `[[${item.join(',')}]]`;
		}
		if (typeof item === 'string') return item.trim();
	}
	return '';
}

// A choice belongs to the open note, so edits and layout changes keep the same image.
export function mediaProperty(value: unknown, previous?: string): string {
	if (!Array.isArray(value) || value.length <= 1) return propertyText(value);
	const choices = value.map(propertyText).filter(Boolean);
	if (!choices.length) return '';
	if (previous && choices.includes(previous)) return previous;
	return choices[Math.floor(Math.random() * choices.length)];
}

export default class Parse {
	constructor(private app: App) {}

	link(str: string, sourcePath: string): ImageOptions | null {
		const wiki = str.match(wikilink);
		const md = str.match(markdown);
		const bare = str.match(bareLink);
		let url = (wiki?.[1] ?? md?.[2] ?? bare?.[1] ?? str).trim();
		let display = wiki?.[2] || md?.[1] || '';
		const obsidianUrl = url.startsWith('obsidian://open?');
		if (obsidianUrl) {
			url = new URLSearchParams(url.slice('obsidian://open'.length)).get('file') ?? '';
		}

		const external = webLink.test(url) || url.startsWith('file:');
		const hash = url.indexOf('#');
		if ((external || obsidianUrl) && hash !== -1) {
			display ||= url.slice(hash + 1);
			url = url.slice(0, hash).trim();
		}
		if (!url) return null;

		if (external) {
			url = url.replace(/^file:\/+/, Platform.resourcePathPrefix);
		} else {
			if (md || bare) {
				try {
					url = decodeURIComponent(url);
				} catch {
					// A literal '%' can be part of a vault filename.
				}
			}
			const file = this.app.metadataCache.getFirstLinkpathDest(url, sourcePath)
				?? this.app.vault.getFileByPath(url);
			if (!file) return null;
			url = this.app.vault.getResourcePath(file);
		}

		return { url, ...this.imageProperties(display) };
	}

	private imageProperties(display: string) {
		const values = display.split(/[x,]/i)
			.map(value => Number.parseInt(value, 10))
			.filter(Number.isFinite);
		return {
			x: values.length === 2 ? values[0] : 0,
			y: values.length === 2 ? values[1] : values[0] ?? 0,
			repeatable: display.toLowerCase().includes('repeat'),
		};
	}

	icon(str: string, sourcePath: string): IconData | null {
		if (!str) return null;
		if (wikilink.test(str) || markdown.test(str) || bareLink.test(str) ||
			webLink.test(str) || str.startsWith('obsidian://open?') || str.startsWith('file:')) {
			const image = this.link(str, sourcePath);
			return image ? { type: IconType.Link, value: image.url } : null;
		}
		return { type: IconType.Text, value: str };
	}
}
