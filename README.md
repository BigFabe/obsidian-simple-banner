# Simple Banner

This fork is maintained by [BigFabe](https://github.com/BigFabe/obsidian-simple-banner). It continues [Sandro Ducceschi’s original plugin](https://github.com/eatcodeplay/obsidian-simple-banner), which has been archived.

Enhance your Obsidian notes with header images, icons, dates and times. Flexible, customizable - fun!

![](https://repository-images.githubusercontent.com/973810470/011547eb-2e67-49c0-9d34-3786b8bfdca0)

## Key features

* Easily add banner images to your notes and control their options using **a single frontmatter property**.
* Supports **external** and **internal** images (Image URLs, Wikilink, Markdown links and Obsidian URLs).
* **Want an icon? We got icons!** With support for Text, Emojis and external as well as internal images (secondary frontmatter property required though).
* **Want to add time and dates?** Yup, that's also supported.
* Frontmatter properties are **customizable**.
* Property value is **preserved as entered**, so you can use it for other things as well - like [Dataview](https://github.com/blacksmithgu/obsidian-dataview).
* **Visually appealing and UX friendly:** Autohide your Frontmatter properties nicely or keep them close to you.
* Options to control **image repeat** and horizontal/vertical **offset**.
* Configure banner, icon and date appearance separately for desktop, tablet and phone.
* Highly optimized plugin that is **fast** and **small**.

## Demo

#### Features Demo v0.1.0
https://github.com/user-attachments/assets/1418a892-f31b-4298-9892-7fa745e02532

#### Features Demo v0.2.0
https://github.com/user-attachments/assets/b8b7f552-5f68-4f0a-ad5f-c0d208df30e7

#### Features Demo v0.3.0

https://github.com/user-attachments/assets/1bcf82db-9e7c-4e54-b081-ccafdd8c937b

## Examples

> [!NOTE]
> For demonstration purposes the examples use YAML. Quote Wikilinks and Markdown links so YAML treats them as text.
>
> * You can add an image in  `Source Mode` or `Live Preview`
> * The examples assume you left the default property name `banner` (changeable in the [settings](#Settings)).

To get you started, the minimum is:

```yaml
# External URL
---
banner: https://link.com/to/your/image.jpg
---

# Internal Asset (Wikilink).
# Optional: add a ! infront, to make it embeddable for things like Dataview
---
banner: "[[path/image.jpg]]"
---

# Internal or External Asset (Markdown Link)
# Optional: add a ! infront, to make it embeddable
---
banner: "[](path/image.jpg)"
---

# Obsidian URL (resolved within this vault without rewriting the note)
---
banner: obsidian://open?vault=my-vault&file=path%2Fimage.jpg
---
```

Obviously you can do this either in `Source Mode` or `Live Preview` .

Want to add a vertical offset? Sure thing - positive or negative numbers are supported:

```yaml
# External URL
---
banner: https://link.com/to/your/image.jpg#20
---

# Internal Asset (Wikilink)
---
banner: "[[path/image.jpg|20]]"
---

# Internal Asset (Markdown)
---
banner: "[20](path/image.jpg)"
---
```

What about a horizontal offset?

```yaml
# External URL
---
banner: https://link.com/to/your/image.jpg#20x20
---

# Internal Asset (Wikilink)
---
banner: "[[path/image.jpg|20x20]]"
---

# Internal Asset (Markdown)
---
banner: "[20x20](path/image.jpg)"
---
```

Having a horizontal offset is mostly useful for repeatable images, so there is support for that as well:

```yaml
# External URL
---
banner: https://link.com/to/your/image.jpg#20x20,repeat
---

# Internal Asset (Wikilink)
---
banner: "[[path/image.jpg|20x20,repeat]]"
---

# Internal Asset (Markdown)
---
banner: "[20x20,repeat](path/image.jpg)"
---
```

Enable **Show icon** and **Show datetime** to display these optional properties.
```yaml
---
banner: "[[path/image.jpg|20x20,repeat]]"
icon: ❤️
datetime: "2026-02-14T09:30"
---
```

### Random banners and icons

Use a YAML list to pick a random banner or icon when you open the note. The choice stays the same while you edit that note. Existing unquoted Wikilinks such as `banner: [[path/image.jpg]]` are also recognized when Obsidian parses them as a nested list.

```yaml
---
banner:
  - "[[forest.jpg]]"
  - "[[mountain.jpg|20]]"
icon:
  - "🌲"
  - "⛰️"
datetime: now
---
```

## Settings

Banner, icon and datetime settings apply to the current device type. Property names and both autohide options apply across devices.

- **Limit banner to readable line length** follows Obsidian’s readable line length setting. When readable line length is off, the banner and icon can use the full width.
- **Fade height** controls how much of the image fades into the background. The default is the bottom 75%. Turn off **Animate banner** to skip the entrance animations.
- **Autohide frontmatter/properties** reveals collapsed properties when you hover over the top of the note. Expanded properties remain editable. Enable **Autohide without a banner** to include notes without images. You can also switch off **Show banner** and use autohide on its own.
- **Show icon without a banner** reserves just enough room for the icon above the note. Enable **Show icon** first.
- **Show datetime** displays the current time on banners without a date unless **Only with property** is enabled. Set `datetime: now` (text) or `datetime: true` (checkbox) for a live clock on selected notes. **Clock background** adds contrast behind the date and time.

External media loads from its original host. If the file type is unclear, the plugin may also send an HTTP HEAD request to that host to identify videos. Use vault attachments to keep media local.

## Installation

This fork uses the original plugin ID, `simple-banner`. If you already have the original installed, disable it first and keep its `data.json` to retain your settings.

1. Download `main.js`, `styles.css` and `manifest.json` from a [release of this fork](https://github.com/BigFabe/obsidian-simple-banner/releases), or [build them locally](CONTRIBUTING.md).
2. Copy the three files into `<vault>/.obsidian/plugins/simple-banner/`.
3. Reload Obsidian and enable **Simple Banner** under **Settings → Community plugins**.

If the settings appear but banners are missing, check that `styles.css` is installed next to `main.js` and comes from the same release.

## Contributing

See the [contributing guide](CONTRIBUTING.md) for local builds and [report issues here](https://github.com/BigFabe/obsidian-simple-banner/issues).

## License

[MIT License](LICENSE)
