import { contrast } from '../src/colors.js';

export function checks(colors) {
  const results = [];
  for (const background of ['canvas', 'surface', 'field', 'soft']) {
    for (const text of ['ink', 'muted', 'accent', 'strong']) {
      results.push({ text, background, ratio: contrast(colors[text], colors[background]) });
    }
  }
  for (const background of ['accent', 'strong']) {
    results.push({ text: 'on-accent', background, ratio: contrast(colors['on-accent'], colors[background]) });
  }
  return results.sort((a, b) => a.ratio - b.ratio);
}
