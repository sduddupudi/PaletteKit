import { PaletteKit, tokens, toCSS, type Palette } from '@sduddupudi/palettekit';
const palette: Palette = 'forest';
const controller = PaletteKit.init({ defaultPalette: palette, floatingButton: false });
const stop = controller.subscribe(({ palette, resolved }) => toCSS(tokens(palette, resolved)));
controller.set({ mode: 'system' });
// @ts-expect-error Only a browser controller can resolve the system appearance.
tokens(palette, 'system');
stop();
controller.destroy();
