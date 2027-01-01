import { DeviceSettings } from '../types/interfaces';

export function cssString(value: string): string {
	return JSON.stringify(value.replace(/[\r\n\f]/g, ' '));
}

export function cssVariables(settings: DeviceSettings): Record<string, string> {
	return {
		'--sb-height': `${settings.height}px`,
		'--sb-note-offset': `${settings.noteOffset}px`,
		'--sb-view-offset': `${settings.viewOffset}px`,
		'--sb-radius': settings.bannerRadius.map(value => `${value}px`).join(' '),
		'--sb-padding': `${settings.bannerPadding}px`,
		'--sb-fade-height': `${settings.bannerFade ? Math.min(100, Math.max(0, settings.bannerFadeHeight)) : 0}%`,
		'--sb-icon-size-w': `${settings.iconSize}px`,
		'--sb-icon-size-h': `${settings.iconSize}px`,
		'--sb-icon-radius': `${settings.iconRadius}px`,
		'--sb-icon-align-h': settings.iconAlignment[0],
		'--sb-icon-align-v': settings.iconAlignment[1],
		'--sb-icon-offset-x': `${settings.iconOffset[0]}px`,
		'--sb-icon-offset-y': `${settings.iconOffset[1]}px`,
		'--sb-icon-border': `${settings.iconBorder}px`,
		'--sb-icon-background': settings.iconBackground ? '' : 'transparent',
		'--sb-dt-align-h': settings.datetimeAlignment[0],
		'--sb-dt-align-v': settings.datetimeAlignment[1],
		'--sb-dt-offset-x': `${settings.datetimeOffset[0]}px`,
		'--sb-dt-offset-y': `${settings.datetimeOffset[1]}px`,
	};
}
