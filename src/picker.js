import { palettes } from './colors.js';

function options(group, values) {
  return values.map(value => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = group;
    input.value = value;
    label.append(input);
    if (group === 'palette') {
      const [base, highlight, ink] = palettes[value];
      const band = document.createElement('span');
      band.style.background = 'linear-gradient(90deg,' + ink + ' 27%,' + base + ' 27% 68%,' + highlight + ' 68%)';
      label.append(band);
    }
    label.append(value[0].toUpperCase() + value.slice(1));
    return label;
  });
}

export function mountPicker(controller, position) {
  const host = document.createElement('div');
  host.className = 'pk-picker ' + position;
  host.innerHTML = `
    <button type="button" class="pk-trigger" aria-label="Choose color palette" title="Choose color palette">
      <span aria-hidden="true"></span>
    </button>
    <section popover="auto" aria-label="Appearance">
      <header><strong>Appearance</strong><button type="button" aria-label="Close picker">×</button></header>
      <form>
        <fieldset><legend>Display mode</legend></fieldset>
        <fieldset><legend>Color palette</legend></fieldset>
      </form>
    </section>`;
  const panel = host.querySelector('section');
  const trigger = host.querySelector('.pk-trigger');
  const close = panel.querySelector('button');
  trigger.popoverTargetElement = panel;
  close.popoverTargetElement = panel;
  close.popoverTargetAction = 'hide';

  const [modes, swatches] = panel.querySelectorAll('fieldset');
  modes.append(...options('mode', ['light', 'dark', 'system']));
  swatches.append(...options('palette', Object.keys(palettes)));
  panel.addEventListener('change', ({ target }) => controller.set({ [target.name]: target.value }));
  controller.subscribe(state => {
    for (const input of panel.querySelectorAll('input')) input.checked = input.value === state[input.name];
  });
  document.body.append(host);
  return host;
}
