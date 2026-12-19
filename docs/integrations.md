# Using PaletteKit in an app

The examples share the [installation instructions](../README.md#installation). Mount one controller at the application boundary. Each example uses the same CSS properties, so changing the framework leaves component styles portable.

## HTML and server-rendered pages

Copy the four runtime files from `src/` into `/vendor/palettekit/` under your static root. Keep the JS files together so their relative imports resolve. In ASP.NET Core this directory can live under `wwwroot`, with the tags in the shared layout.

```html
<link rel="stylesheet" href="/vendor/palettekit/picker.css">
<style>
  body { background: var(--pk-canvas); color: var(--pk-ink); }
  a { color: var(--pk-accent); }
</style>
<script type="module">
  import { init } from '/vendor/palettekit/index.js';
  init({ position: 'bottom-left' });
</script>
```

To prevent a flash of the wrong theme on first paint, a server can render the CSS from `toCSS(tokens(palette, mode))` with a known initial choice. Browser local storage is only available on the client.

## React

Import the picker stylesheet once in your entry point. In Next.js use a client component for the effect.

```jsx
'use client';
import { useEffect } from 'react';
import { init } from '@sduddupudi/palettekit';

export function Appearance() {
  useEffect(() => {
    const kit = init({ storageKey: 'store:theme' });
    return () => kit.destroy();
  }, []);
  return null;
}
```

## Angular

Add the picker stylesheet to your global styles. In the root component, initialize after the first browser render and clean up with the component.

```ts
import { Component, afterNextRender, DestroyRef, inject } from '@angular/core';
import { init } from '@sduddupudi/palettekit';

@Component({ selector: 'app-root', template: '<h1>Store</h1>' })
export class AppComponent {
  private readonly cleanup = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const kit = init();
      this.cleanup.onDestroy(() => kit.destroy());
    });
  }
}
```

## Vue

```vue
<script setup>
import { onMounted, onUnmounted } from 'vue';
import { init } from '@sduddupudi/palettekit';
import '@sduddupudi/palettekit/picker.css';

let kit;
onMounted(() => { kit = init(); });
onUnmounted(() => kit?.destroy());
</script>
```

## Tailwind CSS 4

Expose the variables through your existing theme.

```css
@import "tailwindcss";
@import "@sduddupudi/palettekit/picker.css";

@theme inline {
  --color-surface: var(--pk-surface);
  --color-ink: var(--pk-ink);
  --color-action: var(--pk-accent);
  --color-action-text: var(--pk-on-accent);
}
```

After calling `init()` in the client entry, use `bg-surface text-ink` on cards and `bg-action text-action-text` on buttons.
