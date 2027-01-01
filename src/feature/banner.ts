import { requestUrl } from 'obsidian';
import { ImageOptions } from '../types/interfaces';
import { CSSClasses } from '../types/enums';
import { cssString } from '../utils/domutils';

export async function isVideo(url: string): Promise<boolean> {
	const path = url.split(/[?#]/, 1)[0];
	if (/\.(mp4|webm|ogg|ogv|mov|avi|wmv|mpg|mpeg|3gp|m4v)$/i.test(path)) return true;
	if (!/^https?:\/\//i.test(url) || /\.(jpe?g|png|gif|svg|webp|avif|bmp)$/i.test(path)) return false;

	try {
		const { headers } = await requestUrl({ url, method: 'HEAD' });
		return /^video\//i.test(headers['content-type'] ?? '');
	} catch {
		// Some image hosts don't accept HEAD requests.
		return false;
	}
}

export function getBanner(container: HTMLElement): HTMLElement {
	const current = container.querySelector<HTMLElement>(`:scope > .${CSSClasses.Main}`);
	if (current) return current;

	return container.createDiv({ cls: CSSClasses.Main, prepend: true });
}

export function updateBanner(banner: HTMLElement, image: ImageOptions, video: boolean) {
	const media = banner.querySelector<HTMLElement>(':scope > .sb-media') ?? banner.createDiv('sb-media');
	const previous = media.querySelector('video');
	if (!video) {
		previous?.remove();
	} else if (previous?.getAttribute('src') !== image.url) {
		previous?.remove();
		const player = media.createEl('video');
		player.autoplay = true;
		player.muted = true;
		player.loop = true;
		player.playsInline = true;
		player.src = image.url;
	}

	banner.setCssProps({
		'--sb-img-x': `${image.x}px`,
		'--sb-img-y': `${image.y}px`,
		'--sb-size': image.repeatable ? 'auto' : '',
		'--sb-repeat': image.repeatable ? 'repeat' : '',
		'--sb-url': video ? 'none' : `url(${cssString(image.url)})`,
	});
}
