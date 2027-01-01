import { IconType } from './enums';

export interface ImageOptions {
	url: string;
	x: number;
	y: number;
	repeatable: boolean;
}

export interface IconData {
	value: string;
	type: IconType;
}

//----------------------------------
// Settings Interfaces
//----------------------------------
export interface SimpleBannerSettings {
	desktop: DeviceSettings;
	tablet: DeviceSettings;
	phone: DeviceSettings;
	properties: PropertySettings;
}

export interface DeviceSettings {
	bannerEnabled: boolean;
	height: number;
	viewOffset: number;
	noteOffset: number;
	bannerRadius: number[];
	bannerPadding: number;
	bannerFade: boolean;
	bannerFadeHeight: number;
	bannerReadableWidth: boolean;
	bannerAnimation: boolean;

	iconEnabled: boolean;
	iconWithoutBanner: boolean;
	iconSize: number;
	iconRadius: number;
	iconBackground: boolean;
	iconBorder: number;
	iconAlignment: string[];
	iconOffset: number[];

	datetimeEnabled: boolean;
	datetimeOnPropOnly: boolean;
	datetimeBackground: boolean;
	datetimeAlignment: string[];
	datetimeOffset: number[];
	datetimeTimeFormat: string;
	datetimeDateFormat: string;
}

export interface PropertySettings {
	autohide: boolean;
	autohideWithoutBanner: boolean;
	image: string;
	icon: string;
	datetime: string;
}

export interface SettingCompOptions {
	title: string;
	description: string | DocumentFragment;
	classes?: string[];
	refreshOnUpdate?: boolean;
}

export interface TextOptions extends SettingCompOptions {
	placeholder: string;
	resetValue: string;
	allowEmpty?: boolean;
}

export interface DropdownOptions extends SettingCompOptions {
	choices: { value: string; label: string }[];
	resetValue: string;
}

export interface NumberOptions extends SettingCompOptions {
	placeholder: string;
	resetValue: number | number[];
}
