# PaletteKit

A small JavaScript library that gives your app 12 color palettes, light and dark modes, and an optional floating picker. It writes ten CSS custom properties. Your components decide where to use them.

[Try the playground](https://sduddupudi.github.io/PaletteKit/) · [Read the research notes](docs/research.md) · [Inspect the contrast data](docs/contrast.csv) · [Integration examples](docs/integrations.md)

[![PaletteKit playground with 12 swatches, an interactive contrast chart and copyable CSS variables](docs/ocean.png)](https://sduddupudi.github.io/PaletteKit/)

## Why I built it

I wanted to change the green theme in [GoForDeals](https://github.com/sduddupudi/PriceDropFeed) without restyling every price, chart, button and saved item. The tricky part was deciding what to do with the same brand color in dark mode.

Take Ocean. Its blue link on white measures **6.94:1**. Keep that blue and switch the card underneath it to dark navy, and the ratio drops to **2.38:1**. PaletteKit switches the link to a lighter blue, bringing the ratio to **9.21:1**. A filled button also needs a different label color, so `on-accent` changes with it.

Across all 12 palettes, reusing the light accent on the dark surface missed the normal-text threshold in every case. With the paired accents, **12 of 12** clear it. [See the exact colors and ratios](docs/dark-mode.csv).

## Installation

Install the tagged release from GitHub with npm. The package ships ES modules, TypeScript declarations and a standalone picker stylesheet. It has zero runtime dependencies.

```sh
npm install github:sduddupudi/PaletteKit#v0.1.0
```

In a browser app with a bundler, run this once when the app mounts.

```js
import { init } from '@sduddupudi/palettekit';
import '@sduddupudi/palettekit/picker.css';

const theme = init({ defaultPalette: 'ocean', mode: 'system' });
```

Use the variables on your own elements.

```css
body {
  background: var(--pk-canvas);
  color: var(--pk-ink);
}

.product {
  background: var(--pk-surface);
  border: 1px solid var(--pk-line);
}

.buy {
  background: var(--pk-accent);
  color: var(--pk-on-accent);
}
```

For a static page, the [playground](https://sduddupudi.github.io/PaletteKit/) can generate a complete CSS block. Choose **Light** or **Dark**, select a palette and click **Copy CSS**. The resulting stylesheet works with JavaScript disabled.

## Working with the API

```js
theme.set({ palette: 'ember', mode: 'dark' });
const unsubscribe = theme.subscribe(({ colors, resolved }) => {
  console.log(resolved, colors.accent);
});

// When the app unmounts
unsubscribe();
theme.destroy();
```

| Option | Default | Purpose |
| --- | --- | --- |
| `defaultPalette` | `'ocean'` | Palette for the first visit |
| `mode` | `'system'` | Follow the OS, or choose `'light'` or `'dark'` |
| `storageKey` | `'palettekit:v1'` | Same-origin preference key. Set to `null` for in-memory state |
| `floatingButton` | `true` | Set to `false` to supply your own controls and skip the picker CSS |
| `position` | `'bottom-right'` | Also accepts `'bottom-left'` |

Saved choices take precedence over defaults and sync across tabs. The picker uses native radio groups and the HTML Popover API. To clear a bottom navigation bar, set `--pk-bottom: 5rem` on the page. The picker adds the device safe area.

One controller owns the document at a time. `subscribe` calls your listener immediately and on changes. `destroy()` releases listeners, removes the picker and restores the original inline properties. You can read the current selection through `theme.state`.

### Generate CSS on a server

```js
import { tokens, contrast, toCSS } from '@sduddupudi/palettekit';

const colors = tokens('ember', 'dark');
const css = toCSS(colors);
const ratio = contrast(colors.accent, colors.surface); // about 8.96
```

The pure functions work in Node. `tokens` takes a resolved mode. `contrast` takes two opaque `#rrggbb` values and returns the unrounded ratio.

<details>
<summary>Dark mode preview and token reference</summary>

![The Ember palette in dark mode, with accent contrast selected](docs/ember.png)

| Variable | Intended use |
| --- | --- |
| `--pk-canvas` | Page background |
| `--pk-surface` | Cards, menus and dialogs |
| `--pk-field` | Input background |
| `--pk-soft` | Tinted background for selected items |
| `--pk-line` | Decorative separators |
| `--pk-ink` | Primary text |
| `--pk-muted` | Captions and secondary text |
| `--pk-accent` | Links and filled actions |
| `--pk-strong` | Emphasis and hover states |
| `--pk-on-accent` | Text on accent or strong fills |

</details>

## Running the checks

Use Node.js 24 or newer. The playground runs from source at [localhost](http://127.0.0.1:4173/).

```sh
npm ci
npx playwright install chromium firefox
npm run check
npm run report
npm start
```

The tests cover 18 text/background pairings in each of 24 themes, keyboard navigation, small viewports, system changes, persistence and teardown. CI regenerates both reports and checks them against the committed CSVs. **432 of 432** tested pairs reach 4.5:1. The lowest ratio is 5.13:1 for Olive's muted text on its light tinted surface. A complete accessibility review also needs to examine the actual components and interactions. [Method and limits](docs/research.md)

[MIT](LICENSE) · Sanjay Duddupudi
