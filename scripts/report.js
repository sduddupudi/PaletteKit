import { writeFile } from 'node:fs/promises';
import { contrast, palettes, tokens } from '../src/index.js';
import { checks } from '../demo/checks.js';

// Math.pow can vary by a few ulps across JS engines. Round only at the CSV boundary.
function csvRow(row) {
  return row.map(value => typeof value === 'number' ? value.toFixed(8) : value).join(',');
}

const rows = [];
for (const palette of Object.keys(palettes)) {
  for (const mode of ['light', 'dark']) {
    const colors = tokens(palette, mode);
    for (const { text, background, ratio } of checks(colors)) {
      rows.push([palette, mode, text, background, colors[text], colors[background], ratio]);
    }
  }
}
const csv = ['palette,mode,text,background,text_hex,background_hex,contrast', ...rows.map(csvRow)];
await writeFile(new URL('../docs/contrast.csv', import.meta.url), csv.join('\n') + '\n');
const minimum = rows.reduce((low, row) => row[6] < low[6] ? row : low);
console.log(rows.filter(row => row[6] >= 4.5).length + '/' + rows.length + ' at or above 4.5:1');
console.log('Lowest pair', minimum);

// Hold the dark surface constant to isolate the effect of changing the accent.
const comparison = Object.keys(palettes).map(name => {
  const light = tokens(name, 'light');
  const dark = tokens(name, 'dark');
  return [name, dark.surface, light.accent, contrast(light.accent, dark.surface),
    dark.accent, contrast(dark.accent, dark.surface)];
});
const header = 'palette,dark_surface,light_accent,light_accent_ratio,dark_accent,dark_accent_ratio';
await writeFile(new URL('../docs/dark-mode.csv', import.meta.url),
  [header, ...comparison.map(csvRow)].join('\n') + '\n');
