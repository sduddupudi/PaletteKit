// Each palette starts with a light-mode accent, a dark-mode accent and an ink color.
export const palettes = Object.freeze({
  ocean:  ['#1554bc', '#8cc7ff', '#112340'],
  lagoon: ['#006972', '#61dfdf', '#092d34'],
  forest: ['#156443', '#9bd4ad', '#112b1d'],
  olive:  ['#51630f', '#c1dc78', '#232b11'],
  honey:  ['#855300', '#ffcf59', '#32230e'],
  ember:  ['#ac3e08', '#ffad76', '#361e15'],
  cherry: ['#b12439', '#ff99a0', '#38161e'],
  berry:  ['#a01c6b', '#ff9ed3', '#33162d'],
  orchid: ['#7926a7', '#dfa7ff', '#2b163b'],
  indigo: ['#4b3cc4', '#b3aeff', '#1e1c42'],
  cocoa:  ['#7d4932', '#e9ba96', '#30211b'],
  slate:  ['#394b62', '#b8cee4', '#1b2432']
});
for (const colors of Object.values(palettes)) Object.freeze(colors);

function channels(hex) {
  if (typeof hex !== 'string' || !/^#[a-f0-9]{6}$/i.test(hex)) {
    throw new TypeError('Expected a color in #rrggbb format');
  }
  return hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
}

// Interpolate in sRGB, rounding each output channel to the nearest byte.
function mix(first, second, fraction) {
  const end = channels(second);
  return '#' + channels(first).map((value, i) =>
    Math.round(value + (end[i] - value) * fraction).toString(16).padStart(2, '0')
  ).join('');
}

export function tokens(palette = 'ocean', mode = 'light') {
  if (!Object.hasOwn(palettes, palette)) throw new RangeError('Unknown palette');
  if (mode !== 'dark' && mode !== 'light') throw new RangeError('Expected light or dark');
  const [brand, glow, depth] = palettes[palette];
  const dark = mode === 'dark';
  const surface = dark ? mix('#191b23', depth, 0.52) : '#ffffff';
  return {
    canvas: dark ? mix('#090b11', depth, 0.48) : mix(surface, brand, 0.04),
    surface,
    ink: dark ? mix('#ffffff', glow, 0.12) : depth,
    muted: dark ? mix('#c2c4cb', glow, 0.24) : mix(surface, depth, 0.72),
    line: dark ? mix(surface, glow, 0.17) : mix(surface, brand, 0.15),
    field: dark ? mix(surface, glow, 0.07) : mix(surface, brand, 0.06),
    accent: dark ? glow : brand,
    'on-accent': dark ? depth : '#ffffff',
    strong: dark ? mix('#ffffff', glow, 0.62) : mix(depth, brand, 0.75),
    soft: dark ? mix(surface, glow, 0.13) : mix(surface, brand, 0.10)
  };
}

function luminance(hex) {
  const [r, g, b] = channels(hex).map(byte => {
    const c = byte / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function toCSS(colors) {
  const declarations = Object.entries(colors).map(([key, value]) => {
    if (!/^[a-z][a-z-]*$/.test(key)) throw new TypeError('Invalid token name');
    channels(value);
    return '  --pk-' + key + ': ' + value + ';';
  });
  return ':root {\n' + declarations.join('\n') + '\n}';
}
