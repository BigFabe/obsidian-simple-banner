import { moment } from 'obsidian';
import type momentFactory from 'moment';
import { DeviceSettings } from '../types/interfaces';
import { CSSClasses } from '../types/enums';

export function updateDatetime(banner: HTMLElement, value: string, settings: DeviceSettings) {
	let container = banner.querySelector<HTMLElement>(`:scope > .${CSSClasses.Datetime}`);
	if (!settings.datetimeEnabled || (settings.datetimeOnPropOnly && !value)) {
		container?.remove();
		return;
	}
	container ??= banner.createDiv({ cls: CSSClasses.Datetime, prepend: true });
	const time = container.querySelector('time') ?? container.createEl('time');
	time.toggleClass('sb-clock-background', settings.datetimeBackground);
	const live = !value || /^(now|true)$/i.test(value);
	setTime(time, settings, live ? '' : value);
	if (live) return time;
}

export function setTime(time: HTMLTimeElement, settings: DeviceSettings, value = '') {
	// Obsidian exports the callable Moment factory with a namespace type.
	const makeDate = moment as unknown as typeof momentFactory;
	const date = value ? makeDate(value) : makeDate();
	const { datetimeTimeFormat, datetimeDateFormat } = settings;
	const showTime = datetimeTimeFormat && (!value || /[T ]\d\d:\d\d/.test(value));
	const clock = date.isValid() && showTime ? date.format(datetimeTimeFormat) : '';
	const day = date.isValid() && datetimeDateFormat ? date.format(datetimeDateFormat) : '';
	time.dateTime = date.toISOString() ?? '';
	if (!time.firstChild) {
		time.createSpan();
		time.createSpan();
	}
	const [clockSpan, dateSpan] = time.querySelectorAll('span');
	if (clockSpan.textContent !== clock) clockSpan.textContent = clock;
	if (dateSpan.textContent !== day) dateSpan.textContent = day;
}
