import { init, palettes, toCSS, tokens, contrast } from '../src/index.js';
import { checks } from './checks.js';

const kit = init({ storageKey: 'palettekit-playground' });
const byId = id => document.getElementById(id);
const cap = name => name[0].toUpperCase() + name.slice(1);
const swatches = [];
for (const [name, [base, highlight, ink]] of Object.entries(palettes)) {
  const button = document.createElement('button');
  const strip = document.createElement('i');
  button.append(strip, cap(name));
  button.addEventListener('click', () => kit.set({ palette: name }));
  byId('ramp').append(button);
  swatches.push({ button, strip, name, base, highlight, ink });
}

const modes = byId('mode').querySelectorAll('button');
for (const button of modes) {
  button.onclick = () => kit.set({ mode: button.dataset.mode });
}
byId('open-picker').onclick = () => document.querySelector('.pk-trigger').click();

let timer;
async function copy(value, message) {
  try {
    await navigator.clipboard.writeText(value);
    byId('message').textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => { byId('message').textContent = ''; }, 2500);
  } catch {
    window.prompt('Copy the selected text', value);
  }
}
byId('copy-css').onclick = () => copy(toCSS(kit.state.colors), 'Copied all 10 CSS variables');
byId('copy-js').onclick = () => copy(byId('snippet').textContent, 'Copied JavaScript');

const chart = byId('contrast-chart');
const range = byId('range').querySelectorAll('button');
let text = 'ink';
const bars = swatches.map(({ name }) => {
  const button = document.createElement('button');
  button.innerHTML = '<i></i><span></span>';
  button.onclick = () => kit.set({ palette: name });
  chart.append(button);
  return { name, button };
});

function draw() {
  const { palette, resolved, colors } = kit.state;
  const ratio = contrast(colors[text], colors.surface);
  byId('total').textContent = ratio.toFixed(2) + ':1';
  byId('change').textContent = ratio >= 7 ? 'AAA' : 'AA';
  byId('pair').textContent = cap(palette) + ' · ' + text + ' on surface';
  const values = bars.map(({ name }) => {
    const other = tokens(name, resolved);
    return contrast(other[text], other.surface);
  });
  const limit = Math.ceil(Math.max(...values)) + 1;
  chart.style.setProperty('--threshold', 4.5 / limit * 100 + '%');
  bars.forEach(({ button, name }, index) => {
    const ratio = values[index];
    const bar = button.querySelector('i');
    button.querySelector('span').textContent = ratio.toFixed(2);
    bar.style.height = ratio / limit * 100 + '%';
    bar.style.background = tokens(name, resolved).accent;
    button.title = cap(name) + ' · ' + ratio.toFixed(2) + ':1';
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-pressed', String(name === palette));
  });
}
for (const button of range) {
  button.onclick = () => {
    text = button.textContent.toLowerCase();
    for (const option of range) option.setAttribute('aria-pressed', String(button === option));
    draw();
  };
}

const rows = ['accent','soft','canvas','surface','ink','muted'].map(key => {
  const button = document.createElement('button');
  button.innerHTML = '<i></i>--pk-' + key + '<span></span>';
  button.title = 'Copy ' + key + ' hex value';
  button.onclick = () => copy(kit.state.colors[key], 'Copied ' + kit.state.colors[key]);
  byId('tokens').append(button);
  return { key, button };
});

kit.subscribe(({ palette, mode, resolved, colors }) => {
  for (const { button, strip, name, base, highlight, ink } of swatches) {
    button.setAttribute('aria-pressed', String(name === palette));
    const [first, middle] = resolved === 'dark' ? [highlight, base] : [base, highlight];
    strip.style.background = 'linear-gradient(' + first + ' 55%, ' + middle + ' 55% 79%, ' + ink + ' 79%)';
  }
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  byId('selection').textContent = cap(palette) + ' / ' + cap(resolved);
  for (const { key, button } of rows) {
    button.querySelector('i').style.backgroundColor = colors[key];
    button.querySelector('span').textContent = colors[key];
  }
  const scores = checks(colors);
  byId('score').textContent = scores[0].ratio.toFixed(2) + ':1';
  byId('results').innerHTML = scores.map(({ text, background, ratio }) =>
    '<tr><td>' + text + '</td><td>' + background + '</td><td>' + ratio.toFixed(2) + ':1</td></tr>'
  ).join('');
  byId('explanation').textContent = 'For ' + cap(palette) + ' in ' + resolved + ' mode, ' +
    scores.filter(row => row.ratio >= 4.5).length + ' of ' + scores.length +
    ' pairs meet the WCAG 2.2 AA threshold of 4.5:1 for normal text. Ratios are rounded for display.';
  byId('snippet').textContent = `import { init } from '@sduddupudi/palettekit';
import '@sduddupudi/palettekit/picker.css';

const theme = init({
  defaultPalette: '${palette}',
  mode: '${mode}'
});`;
  draw();
});
