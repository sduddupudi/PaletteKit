import { palettes, tokens } from './colors.js';
import { mountPicker } from './picker.js';

export { palettes, tokens, contrast, toCSS } from './colors.js';

let active = false;
function valid({ palette, mode }) {
  return typeof palette === 'string' && Object.hasOwn(palettes, palette)
    && ['light', 'dark', 'system'].includes(mode);
}

export function init({
  defaultPalette = 'ocean',
  mode = 'system',
  storageKey = 'palettekit:v1',
  floatingButton = true,
  position = 'bottom-right'
} = {}) {
  const defaults = { palette: defaultPalette, mode };
  if (!valid(defaults)) throw new RangeError('Invalid palette or mode');
  if (!['bottom-left', 'bottom-right'].includes(position)) throw new RangeError('Invalid position');
  if (active) throw new Error('PaletteKit is already active. Call destroy() before initializing again.');

  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const listeners = new Set();
  const properties = Object.keys(tokens()).map(key => '--pk-' + key).concat('color-scheme');
  const original = properties.map(key => [
    key, root.style.getPropertyValue(key), root.style.getPropertyPriority(key)
  ]);
  let state;
  let destroyed = false;

  function read(raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && valid(parsed)) return { palette: parsed.palette, mode: parsed.mode };
    } catch { /* Discard damaged or obsolete preferences. */ }
    return defaults;
  }

  function apply({ palette, mode }) {
    const resolved = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode;
    const colors = Object.freeze(tokens(palette, resolved));
    state = Object.freeze({ palette, mode, resolved, colors });
    for (const [key, value] of Object.entries(colors)) root.style.setProperty('--pk-' + key, value);
    root.style.colorScheme = resolved;
    for (const update of listeners) update(state);
  }

  function restore() {
    if (!storageKey) return;
    let raw;
    try {
      raw = localStorage.getItem(storageKey);
    } catch {
      return;
    }
    apply(read(raw));
  }

  function systemChanged() {
    if (state.mode === 'system') apply(state);
  }

  function storageChanged(event) {
    if (event.key === storageKey || event.key === null) restore();
  }

  function checkActive() {
    if (destroyed) throw new Error('PaletteKit was destroyed');
  }

  const controller = {
    get state() { return state; },
    set({ palette = state.palette, mode = state.mode }) {
      checkActive();
      const next = { palette, mode };
      if (!valid(next)) throw new RangeError('Invalid palette or mode');
      if (storageKey) {
        try { localStorage.setItem(storageKey, JSON.stringify(next)); }
        catch { /* Keep this page usable when writes are blocked. */ }
      }
      apply(next);
    },
    subscribe(update) {
      checkActive();
      update(state);
      listeners.add(update);
      return () => listeners.delete(update);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      active = false;
      media.removeEventListener('change', systemChanged);
      window.removeEventListener('storage', storageChanged);
      picker?.remove();
      listeners.clear();
      for (const [key, value, priority] of original) root.style.setProperty(key, value, priority);
    }
  };

  if (floatingButton && !document.body) throw new Error('Mount the picker after the body exists');
  restore();
  if (!state) apply(defaults);
  const picker = floatingButton ? mountPicker(controller, position) : null;
  media.addEventListener('change', systemChanged);
  if (storageKey) window.addEventListener('storage', storageChanged);
  active = true;
  return controller;
}

export const PaletteKit = { init };
