import { App, Platform, PluginSettingTab, requireApiVersion, sanitizeHTMLToDom, Setting } from 'obsidian';
import SimpleBanner from '../main';
import { DeviceType } from '../types/enums';
import { DropdownOptions, NumberOptions, SettingCompOptions, SimpleBannerSettings, TextOptions } from '../types/interfaces';

const DEFAULT_SETTINGS: SimpleBannerSettings = {
	desktop: {
		bannerEnabled: true,
		height: 240,
		viewOffset: 0,
		noteOffset: -32,
		bannerRadius: [8, 8, 8, 8],
		bannerPadding: 8,
		bannerFade: true,
		bannerFadeHeight: 75,
		bannerReadableWidth: false,
		bannerAnimation: true,

		iconEnabled: false,
		iconWithoutBanner: false,
		iconSize: 96,
		iconRadius: 8,
		iconBackground: true,
		iconBorder: 2,
		iconAlignment: ['flex-start', 'flex-end'],
		iconOffset: [0, -24],

		datetimeEnabled: false,
		datetimeOnPropOnly: false,
		datetimeBackground: false,
		datetimeAlignment: ['flex-end', 'flex-start'],
		datetimeOffset: [0, 0],
		datetimeTimeFormat: 'HH:mm',
		datetimeDateFormat: 'dddd, MMMM Do YYYY',
	},

	tablet: {
		bannerEnabled: true,
		height: 190,
		viewOffset: 0,
		noteOffset: -32,
		bannerRadius: [8, 8, 8, 8],
		bannerPadding: 8,
		bannerFade: true,
		bannerFadeHeight: 75,
		bannerReadableWidth: false,
		bannerAnimation: true,

		iconEnabled: false,
		iconWithoutBanner: false,
		iconSize: 96,
		iconRadius: 8,
		iconBackground: true,
		iconBorder: 2,
		iconAlignment: ['flex-start', 'flex-end'],
		iconOffset: [0, -24],

		datetimeEnabled: false,
		datetimeOnPropOnly: false,
		datetimeBackground: false,
		datetimeAlignment: ['flex-end', 'flex-start'],
		datetimeOffset: [0, 0],
		datetimeTimeFormat: 'HH:mm',
		datetimeDateFormat: 'dddd, MMMM Do YYYY',
	},

	phone: {
		bannerEnabled: true,
		height: 160,
		viewOffset: 0,
		noteOffset: -32,
		bannerRadius: [8, 8, 8, 8],
		bannerPadding: 8,
		bannerFade: true,
		bannerFadeHeight: 75,
		bannerReadableWidth: false,
		bannerAnimation: true,

		iconEnabled: false,
		iconWithoutBanner: false,
		iconSize: 56,
		iconRadius: 8,
		iconBackground: true,
		iconBorder: 2,
		iconAlignment: ['flex-start', 'flex-end'],
		iconOffset: [0, -24],

		datetimeEnabled: false,
		datetimeOnPropOnly: false,
		datetimeBackground: false,
		datetimeAlignment: ['flex-end', 'flex-start'],
		datetimeOffset: [0, 0],
		datetimeTimeFormat: 'HH:mm',
		datetimeDateFormat: 'dddd, MMMM Do YYYY',
	},

	properties: {
		autohide: true,
		autohideWithoutBanner: false,
		image: 'banner',
		icon: 'icon',
		datetime: 'datetime',
	},
}
interface Row {
	name: string;
	desc: string | DocumentFragment;
	render: (setting: Setting) => void;
}

interface Group {
	type: 'group';
	heading?: string;
	items: Row[];
}

const ICON_RESET = 'rotate-ccw';
const TEXT_RESET = 'Restore default';

/**
 * Represents the settings tab for configuring the SimpleBanner plugin.
 *
 */
export default class Settings extends PluginSettingTab {
	plugin: SimpleBanner;

	constructor(app: App, plugin: SimpleBanner) {
		super(app, plugin);
		this.plugin = plugin;
	}

	static get currentDevice(): DeviceType {
		if (Platform.isPhone) {
			return DeviceType.Phone;
		}
		if (Platform.isTablet) {
			return DeviceType.Tablet;
		}
		return DeviceType.Desktop;
	}

	static prepare(data: Partial<SimpleBannerSettings>): SimpleBannerSettings {
		// Copy the arrays too. Editing a setting must not change its reset value.
		const defaults = structuredClone(DEFAULT_SETTINGS);
		return {
			desktop: { ...defaults.desktop, ...data.desktop },
			tablet: { ...defaults.tablet, ...data.tablet },
			phone: { ...defaults.phone, ...data.phone },
			properties: { ...defaults.properties, ...data.properties },
		};
	}

	getSettingDefinitions(): Group[] {
		const groups: Group[] = [
			{ type: 'group', items: this.createBannerSettings() },
			{ type: 'group', heading: 'Frontmatter', items: this.createFrontmatterSettings() },
			{ type: 'group', heading: 'Icon', items: this.createIconSettings() },
		];
		if (this.plugin.settings[Settings.currentDevice].bannerEnabled) {
			groups.push({ type: 'group', heading: 'Datetime', items: this.createDatetimeSettings() });
		}
		return groups;
	}

	// Obsidian before 1.13 uses display() instead of setting definitions.
	display(): void {
		this.containerEl.empty();
		for (const { heading, items } of this.getSettingDefinitions()) {
			if (heading) new Setting(this.containerEl).setHeading().setName(heading).setClass('sbs-heading');
			for (const item of items) {
				item.render(new Setting(this.containerEl).setName(item.name).setDesc(item.desc));
			}
		}
	}

	private refreshSettings() {
		if (requireApiVersion('1.13.0')) this.update();
		else this.display();
	}

	private createBannerSettings() {
		const rows: Row[] = [];
		const currentDevice = Settings.currentDevice;
		const settings = this.plugin.settings[currentDevice];
		const defaultSettings = DEFAULT_SETTINGS[currentDevice];

		rows.push(this.toggleRow({
			title: 'Show banner',
			description: 'Show banners on this device.',
			refreshOnUpdate: true,
		}, settings, 'bannerEnabled'));

		if (settings.bannerEnabled) {
			rows.push(this.numberRow({
				title: 'Height',
				description: `Height of the banner on your ${currentDevice} device (in pixels).`,
				placeholder: 'Enter a number',
				resetValue: defaultSettings.height,
			}, settings, 'height'));

			rows.push(this.numberRow({
				title: 'Padding',
				description: 'Padding of the banner from the edges of the note in pixels.',
				placeholder: 'Enter a number',
				resetValue: defaultSettings.bannerPadding,
			}, settings, 'bannerPadding'));

			rows.push(this.numberRow({
				title: 'Note offset',
				description: 'Move the note content up or down in pixels.',
				placeholder: 'Enter a number',
				resetValue: defaultSettings.noteOffset,
			}, settings, 'noteOffset'));

			rows.push(this.numberRow({
				title: 'View offset',
				description: 'Move the position of the view content in pixels.',
				placeholder: 'Enter a number',
				resetValue: defaultSettings.viewOffset,
			}, settings, 'viewOffset'));

			rows.push(this.numberRow({
				title: 'Border radius',
				description: 'Size of the border radius in pixels.',
				placeholder: '8',
				resetValue: defaultSettings.bannerRadius,
				classes: ['sbs-grid-radius'],
			}, settings, 'bannerRadius'));

			rows.push(this.toggleRow({
				title: 'Limit banner to readable line length',
				description: 'Match the note width when readable line length is enabled.',
			}, settings, 'bannerReadableWidth'));

			rows.push(this.toggleRow({
				title: 'Animate banner',
				description: 'Animate the banner, icon and clock when opening a note.',
			}, settings, 'bannerAnimation'));

			rows.push(this.toggleRow({
				title: 'Fade',
				description: 'Fade the image out towards the content.',
				refreshOnUpdate: true,
			}, settings, 'bannerFade'));

			if (settings.bannerFade) {
				rows.push(this.numberRow({
					title: 'Fade height',
					description: 'Percentage of the banner that fades out from the bottom (0–100).',
					placeholder: '75',
					resetValue: defaultSettings.bannerFadeHeight,
					classes: ['sbs-spacer'],
				}, settings, 'bannerFadeHeight'));
			}
		}
		return rows;
	}

	private createFrontmatterSettings() {
		const rows: Row[] = [];
		const settings = this.plugin.settings;

		rows.push(this.toggleRow({
			title: 'Autohide frontmatter/properties',
			description: 'Reveal collapsed properties when you hover over the top of the note.',
			refreshOnUpdate: true,
		}, settings.properties, 'autohide'));

		if (settings.properties.autohide) {
			rows.push(this.toggleRow({
				title: 'Autohide without a banner',
				description: 'Also hide collapsed properties on notes without a banner image.',
			}, settings.properties, 'autohideWithoutBanner'));
		}

		rows.push(this.textRow({
			title: 'Banner property',
			description: 'Name of the banner property this plugin will look for in the frontmatter.',
			placeholder: 'Default: banner',
			resetValue: DEFAULT_SETTINGS.properties.image,
		}, settings.properties, 'image'));

		rows.push(this.textRow({
			title: 'Icon property',
			description: 'Name of the icon property this plugin will look for in the frontmatter.',
			placeholder: 'Default: icon',
			resetValue: DEFAULT_SETTINGS.properties.icon,
		}, settings.properties, 'icon'));

		rows.push(this.textRow({
			title: 'Datetime property',
			description: 'Name of the datetime property this plugin will look for in the frontmatter.',
			placeholder: 'Default: datetime',
			resetValue: DEFAULT_SETTINGS.properties.datetime,
			classes: ['sbs-spacer'],
		}, settings.properties, 'datetime'));
		return rows;
	}

	private createIconSettings() {
		const rows: Row[] = [];
		const currentDevice = Settings.currentDevice;
		const settings = this.plugin.settings[currentDevice];
		const defaultSettings = DEFAULT_SETTINGS[currentDevice];

		rows.push(this.toggleRow({
			title: 'Show icon',
			description: 'Enable or disable the icon.',
			refreshOnUpdate: true,
		}, settings, 'iconEnabled'));

		if (settings.iconEnabled) {
			rows.push(this.toggleRow({
				title: 'Show icon without a banner',
				description: 'Show a compact icon above notes that have no banner image.',
			}, settings, 'iconWithoutBanner'));

			rows.push(this.numberRow({
				title: 'Icon size',
				description: 'Size of the icon in pixels.',
				placeholder: 'Enter a number',
				resetValue: defaultSettings.iconSize,
			}, settings, 'iconSize'));

			rows.push(this.toggleRow({
				title: 'Icon background',
				description: 'Enable or disable the icon background.',
			}, settings, 'iconBackground'));

			rows.push(this.numberRow({
				title: 'Border size',
				description: 'Size of the border in pixels.',
				placeholder: 'Enter a number',
				resetValue: defaultSettings.iconBorder,
			}, settings, 'iconBorder'));

			rows.push(this.numberRow({
				title: 'Border radius',
				description: 'Size of the border radius in pixels.',
				placeholder: 'Enter a number',
				resetValue: defaultSettings.iconRadius,
			}, settings, 'iconRadius'));

			rows.push(this.dropdownRow({
				title: 'Icon alignment - horizontal',
				description: 'Horizontal alignment of the icon.',
				choices: [
					{ label: 'Left', value: 'flex-start' },
					{ label: 'Middle', value: 'center' },
					{ label: 'Right', value: 'flex-end' },
				],
				resetValue: defaultSettings.iconAlignment[0],
			}, settings, 'iconAlignment', 0));

			rows.push(this.dropdownRow({
				title: 'Icon alignment - vertical',
				description: 'Vertical alignment of the icon.',
				choices: [
					{ label: 'Top', value: 'flex-start' },
					{ label: 'Middle', value: 'center' },
					{ label: 'Bottom', value: 'flex-end' },
				],
				resetValue: defaultSettings.iconAlignment[1],
			}, settings, 'iconAlignment', 1));

			rows.push(this.numberRow({
				title: 'Icon offset',
				description: 'Offset the X and Y position of the icon in pixels',
				placeholder: '0',
				resetValue: defaultSettings.iconOffset,
				classes: ['sbs-grid-xy', 'sbs-spacer'],
			}, settings, 'iconOffset'));
		}
		return rows;
	}

	private createDatetimeSettings() {
		const rows: Row[] = [];
		const currentDevice = Settings.currentDevice;
		const settings = this.plugin.settings[currentDevice];
		const defaultSettings = DEFAULT_SETTINGS[currentDevice];

		rows.push(this.toggleRow({
			title: 'Show datetime',
			description: 'Enable or disable the display of a datetime.',
			refreshOnUpdate: true,
		}, settings, 'datetimeEnabled'));

		if (settings.datetimeEnabled) {
			rows.push(this.toggleRow({
				title: 'Only with property',
				description: 'Show a date or time only on notes with this property. Use "now" or true for a live clock.',
			}, settings, 'datetimeOnPropOnly'));

			rows.push(this.toggleRow({
				title: 'Clock background',
				description: 'Add a tinted background behind the date and time.',
			}, settings, 'datetimeBackground'));

			rows.push(this.textRow({
				title: 'Time formatting',
				description: sanitizeHTMLToDom('Define how time should be displayed. Leave empty to disable.<br/>Obsidian uses moment.js for formatting. <a href="https://momentjs.com/docs/#/displaying/format/" target="_blank">Learn more</a>'),
				placeholder: 'Default: HH:mm',
				allowEmpty: true,
				resetValue: defaultSettings.datetimeTimeFormat,
			}, settings, 'datetimeTimeFormat'));

			rows.push(this.textRow({
				title: 'Date formatting',
				description: sanitizeHTMLToDom('Define how the date should be displayed. Leave empty to disable.<br/>Obsidian uses moment.js for formatting. <a href="https://momentjs.com/docs/#/displaying/format/" target="_blank">Learn more</a>'),
				placeholder: 'Default: dddd, MMMM Do YYYY',
				allowEmpty: true,
				resetValue: defaultSettings.datetimeDateFormat,
			}, settings, 'datetimeDateFormat'));

			rows.push(this.dropdownRow({
				title: 'Datetime alignment - horizontal',
				description: 'Horizontal alignment of the datetime.',
				choices: [
					{ label: 'Left', value: 'flex-start' },
					{ label: 'Middle', value: 'center' },
					{ label: 'Right', value: 'flex-end' },
				],
				resetValue: defaultSettings.datetimeAlignment[0],
			}, settings, 'datetimeAlignment', 0));

			rows.push(this.dropdownRow({
				title: 'Datetime alignment - vertical',
				description: 'Vertical alignment of the datetime.',
				choices: [
					{ label: 'Top', value: 'flex-start' },
					{ label: 'Middle', value: 'center' },
					{ label: 'Bottom', value: 'flex-end' },
				],
				resetValue: defaultSettings.datetimeAlignment[1],
			}, settings, 'datetimeAlignment', 1));

			rows.push(this.numberRow({
				title: 'Datetime offset',
				description: 'Offset the X and Y position of the datetime in pixels',
				placeholder: '0',
				resetValue: defaultSettings.datetimeOffset,
				classes: ['sbs-grid-xy', 'sbs-spacer'],
			}, settings, 'datetimeOffset'));
		}
		return rows;
	}

	private row(options: SettingCompOptions, render: (setting: Setting) => void): Row {
		return {
			name: options.title,
			desc: options.description,
			render: setting => {
				for (const cls of options.classes ?? []) setting.setClass(cls);
				render(setting);
			},
		};
	}

	private addReset(setting: Setting, reset: () => void) {
		setting.addExtraButton(button => button
			.setIcon(ICON_RESET)
			.setTooltip(TEXT_RESET)
			.onClick(() => {
				reset();
				this.refreshSettings();
				void this.plugin.saveSettings();
			})
		);
	}

	private toggleRow<K extends string>(options: SettingCompOptions, obj: Record<K, boolean>, prop: K) {
		return this.row(options, setting => {
			setting.addToggle(toggle => toggle
				.setValue(obj[prop])
				.onChange(value => {
					obj[prop] = value;
					if (options.refreshOnUpdate) this.refreshSettings();
					void this.plugin.saveSettings();
				})
			);
		});
	}

	private dropdownRow<K extends string>(options: DropdownOptions, obj: Record<K, string[]>, prop: K, index: number) {
		return this.row(options, setting => {
			this.addReset(setting, () => { obj[prop][index] = options.resetValue; });
			setting.addDropdown(dropdown => {
				for (const { value, label } of options.choices) dropdown.addOption(value, label);
				dropdown.setValue(obj[prop][index]).onChange(value => {
					obj[prop][index] = value;
					void this.plugin.saveSettings();
				});
			});
		});
	}

	private textRow<K extends string>(options: TextOptions, obj: Record<K, string>, prop: K) {
		return this.row(options, setting => {
			this.addReset(setting, () => { obj[prop] = options.resetValue; });
			setting.addText(text => text
				.setPlaceholder(options.placeholder)
				.setValue(obj[prop])
				.onChange(value => {
					obj[prop] = options.allowEmpty ? value : value.trim() || options.resetValue;
					void this.plugin.saveSettings();
				})
			);
		});
	}

	private numberRow<K extends string>(options: NumberOptions, obj: Record<K, number | number[]>, prop: K) {
		return this.row(options, setting => {
			const defaults = options.resetValue;
			this.addReset(setting, () => { obj[prop] = Array.isArray(defaults) ? [...defaults] : defaults; });
			const values = Array.isArray(obj[prop]) ? obj[prop] : [obj[prop]];
			values.forEach((value, index) => {
				setting.addText(text => text
					.setPlaceholder(options.placeholder)
					.setValue(String(value))
					.onChange(input => {
						const parsed = Number.parseInt(input, 10);
						const fallback = Array.isArray(defaults) ? defaults[index] : defaults;
						const number = Number.isFinite(parsed) ? parsed : fallback;
						if (Array.isArray(obj[prop])) obj[prop][index] = number;
						else obj[prop] = number;
						void this.plugin.saveSettings();
					})
				);
			});
		});
	}
}
