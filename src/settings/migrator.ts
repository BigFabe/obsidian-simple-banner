import { SimpleBannerSettings } from '../types/interfaces';
import Settings from './settings';

interface LegacySettings {
	desktopHeight?: number;
	tabletHeight?: number;
	mobileHeight?: number;
	offset?: number;
	fade?: boolean;
	radius?: number[];
	padding?: number;
	propertyName?: string;
}

export function loadSettings(saved: unknown): SimpleBannerSettings {
	if (!saved || typeof saved !== 'object') return Settings.prepare({});
	const data = saved as Partial<SimpleBannerSettings> & LegacySettings;
	const settings = Settings.prepare(data);

	// Versions before 0.2 stored these values at the top level.
	const { desktop, tablet, phone, properties } = settings;
	desktop.height = data.desktopHeight ?? desktop.height;
	tablet.height = data.tabletHeight ?? tablet.height;
	phone.height = data.mobileHeight ?? phone.height;
	properties.image = data.propertyName ?? properties.image;
	for (const device of [desktop, tablet, phone]) {
		device.noteOffset = data.offset ?? device.noteOffset;
		device.bannerFade = data.fade ?? device.bannerFade;
		device.bannerPadding = data.padding ?? device.bannerPadding;
		if (data.radius) device.bannerRadius = [...data.radius];
	}
	return settings;
}
