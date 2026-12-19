# What happens when a link goes dark?

I started with a practical question from GoForDeals. Could a shopper choose a different brand color while prices, product details and buttons stayed legible? That led to two separate questions. One is about how people respond to color in a shopping environment. The other can be answered directly from the pixels a stylesheet asks a browser to draw.

## A controlled comparison

I held each dark card background fixed. First I used its light-mode link color, then I switched just the link to the paired dark-mode accent. The table shows contrast against that same background. Higher ratios indicate a larger difference in relative luminance.

| Palette | Dark surface | Reused light accent | Paired dark accent |
| --- | --- | ---: | ---: |
| Ocean | `#151f32` | 2.38:1 | 9.21:1 |
| Forest | `#152320` | 2.27:1 | 9.60:1 |
| Ember | `#281d1c` | 2.69:1 | 8.96:1 |
| Slate | `#1a202b` | 1.83:1 | 10.10:1 |

All twelve reused accents fall below 4.5:1. The paired accents range from 8.24:1 to 11.09:1. These results depend on the particular colors bundled with PaletteKit. [All 12 comparisons, including both foreground hex values](dark-mode.csv)

A second issue surfaced with filled buttons. White text on Ocean's dark-mode accent `#8cc7ff` measures only **1.79:1**. Using the deeper `#112340` label raises it to **8.76:1**. That is why the library ships a separate `on-accent` token.

## Why Ocean is the initial palette

Three papers informed the starting point. Each tested a different setting.

- **Retail environments.** Bellizzi and Hite compared predominantly blue and red environments in two laboratory simulations. Participants in the blue setting showed more inclination to browse and made more simulated purchases. I chose a cool initial palette for a catalog where people spend time comparing products. The study used simulated retail spaces, so the result has limited reach for a web interface. [Bellizzi & Hite, 1992, Psychology & Marketing](https://doi.org/10.1002/mar.4220090502)
- **Online prices.** Hsieh and colleagues studied how website background hue and brightness interacted with merchandise price. Responses varied with price level, especially for expensive items. PaletteKit uses a lightly tinted canvas and a separate card surface, which lets an app change emphasis without recoloring product images. Their study did not evaluate these specific hex values or a modern dark-mode toggle. [Hsieh et al., 2018, Journal of Interactive Marketing](https://doi.org/10.1016/j.intmar.2017.08.001)
- **Chroma and lightness.** Gorn and colleagues varied color properties in ads. They connected higher chroma with excitement and higher color value with relaxation. That distinction suggested a practical split between a saturated action color and a quieter selected background. Advertising responses cannot establish which button color will perform best in a checkout. [Gorn et al., 1997, Management Science](https://doi.org/10.1287/mnsc.43.10.1387)

Ocean is a starting choice. The other palettes are design alternatives. The observed results here are contrast calculations. Conversion rates, trust, task completion and user preference have yet to be measured for this library.

## How to reproduce the numbers

Run `npm run report` from the repository root. It reads the same [token generator](../src/colors.js) and [pair definitions](../demo/checks.js) as the playground.

1. Each palette contributes three hand-picked hex colors. The generator interpolates channels in sRGB, rounding to eight-bit values. Those are the actual CSS colors used in the calculation.
2. For each channel scaled to 0–1, divide by 12.92 when the value is at most 0.04045. Otherwise use `((c + 0.055) / 1.055) ** 2.4`. Relative luminance is `0.2126 R + 0.7152 G + 0.0722 B`.
3. Compute `(lighter + 0.05) / (darker + 0.05)`. Compare the full ratio with 4.5 before rounding for display. The playground uses 7 for its AAA text indicator. [WCAG 2.2 minimum contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Enhanced contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html)
4. Check four foregrounds (`ink`, `muted`, `accent`, `strong`) against four backgrounds (`canvas`, `surface`, `field`, `soft`). Add `on-accent` over both `accent` and `strong`. That gives 18 pairs × 12 palettes × 2 modes, or **432 checks**.

The closest pair is Olive light, `#616654` on `#eeefe7`, at **5.13:1**. All 432 pass the 4.5:1 check. The tests use full precision. Both CSVs record eight decimal places so different systems can reproduce the same files despite tiny differences in floating-point math. [Full results](contrast.csv)

### Where the checks end

The report covers opaque text on solid backgrounds. An application still needs to check translucent overlays, images, focus indicators, chart marks, control boundaries and how it communicates state to people who cannot distinguish two hues. The `line` token is for decorative dividers. For any essential control boundary, check the rendered component against its actual surroundings. [WCAG non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

A useful next experiment for a store would keep product images, order, prices and copy fixed, then vary the palette and measure the time and error rate when finding the lowest price. That would test a shopping task directly.
