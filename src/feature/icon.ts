import { Platform } from 'obsidian';
import { IconData } from '../types/interfaces';
import { CSSClasses, IconType } from '../types/enums';
import { cssString } from '../utils/domutils';

export function updateIcon(banner: HTMLElement, icon: IconData | null, size: number) {
	let container = banner.querySelector<HTMLElement>(`:scope > .${CSSClasses.Icon}`);
	if (!icon) {
		container?.remove();
		return;
	}
	if (!container) {
		container = banner.createDiv({ cls: CSSClasses.Icon, prepend: true });
		container.toggleClass(CSSClasses.IsWindows, Platform.isWin);
	}
	const element = container.querySelector('div') ?? container.createDiv();
	element.dataset.type = icon.type;
	const value = cssString(icon.value);
	element.setCssProps({
		'--sb-icon-value': icon.type === IconType.Link ? `url(${value})` : value,
		'--sb-icon-fontsize': icon.type === IconType.Text ? fontSize(element, icon.value, size) : '',
	});
}

function fontSize(element: HTMLElement, text: string, size: number) {
	const sample = element.createSpan({ cls: 'sb-icon-measure', text: text.toUpperCase() });
	sample.setCssProps({ 'font-size': `${size}px` });
	const width = sample.offsetWidth;
	sample.remove();
	const scale = width > 0 ? Math.min(1, (size - 16) / width) : 1;
	return `${Math.max(1, Math.floor(size * scale))}px`;
}
