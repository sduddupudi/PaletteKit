export type Palette = 'ocean' | 'lagoon' | 'forest' | 'olive' | 'honey' | 'ember'
  | 'cherry' | 'berry' | 'orchid' | 'indigo' | 'cocoa' | 'slate';
export type Mode = 'dark' | 'light' | 'system';
export type Token = 'canvas' | 'surface' | 'ink' | 'muted' | 'line' | 'field'
  | 'accent' | 'on-accent' | 'strong' | 'soft';
export type Colors = Record<Token, string>;
export interface Options {
  defaultPalette?: Palette;
  mode?: Mode;
  storageKey?: string | null;
  floatingButton?: boolean;
  position?: 'bottom-left' | 'bottom-right';
}
export interface State {
  readonly palette: Palette;
  readonly mode: Mode;
  readonly resolved: Exclude<Mode, 'system'>;
  readonly colors: Readonly<Colors>;
}
export interface Controller {
  readonly state: State;
  set(options: { palette?: Palette; mode?: Mode }): void;
  subscribe(update: (state: State) => void): () => void;
  destroy(): void;
}
export const palettes: Readonly<Record<Palette, readonly [string, string, string]>>;
export function tokens(palette?: Palette, mode?: Exclude<Mode, 'system'>): Colors;
export function contrast(first: string, second: string): number;
export function toCSS(colors: Colors): string;
export function init(options?: Options): Controller;
export const PaletteKit: { init: typeof init };
