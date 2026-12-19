import { chromium, firefox } from 'playwright';
import { strict as assert } from 'node:assert';
import { serve } from '../scripts/serve.js';

async function exercise(browser, origin) {
  const page = await browser.newPage({ colorScheme: 'light' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(5000);
  await page.goto(origin);
  await page.locator('#ramp button').first().waitFor();
  const picker = page.locator('.pk-picker section');
  const radio = name => picker.getByRole('radio', { name, exact: true });

  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width < 400 ? 640 : 900 });
    await page.getByRole('button', { name: 'Choose color palette' }).click();
    await radio('System').waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    const box = await picker.boundingBox();
    assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width);
    await page.keyboard.press('Escape');
    assert.equal(await picker.isVisible(), false);
  }

  await page.getByText('Open picker', { exact: true }).click();
  assert.ok(await radio('Ocean').isChecked());
  await radio('Forest').check();
  await page.keyboard.press('ArrowRight');
  assert.ok(await radio('Olive').isChecked());
  await radio('Dark').check();
  await page.reload();
  await page.getByText('Olive / Dark', { exact: true }).waitFor();
  await page.locator('[data-mode="system"]').click();
  await page.getByText('Olive / Light', { exact: true }).waitFor();
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.getByText('Olive / Dark', { exact: true }).waitFor();
  await page.locator('#ramp button').last().click();
  await page.locator('#range button').last().click();
  assert.equal(await page.locator('#pair').innerText(), 'Slate · accent on surface');
  assert.equal(await page.locator('#results tr').count(), 18);

  // Exercise the library independently of the playground and its styles.
  await page.route(origin + '/blank', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }));
  await page.goto(origin + '/blank');
  const restored = await page.evaluate(async () => {
    const { init } = await import('/src/index.js');
    const root = document.documentElement;
    root.style.setProperty('--pk-ink', 'navy', 'important');
    const kit = init({ storageKey: null, floatingButton: false });
    const events = [];
    const stop = kit.subscribe(({ palette }) => events.push(palette));
    kit.set({ palette: 'ember' });
    stop();
    kit.set({ palette: 'cherry' });
    kit.destroy();
    kit.destroy();
    const second = init({ floatingButton: false, storageKey: null });
    second.destroy();
    return [events, root.style.getPropertyValue('--pk-ink'), root.style.getPropertyPriority('--pk-ink')];
  });
  assert.deepEqual(restored, [['ocean', 'ember'], 'navy', 'important']);
  assert.deepEqual(errors, []);
}

const server = await serve();
try {
  for (const engine of [chromium, firefox]) {
    const browser = await engine.launch();
    try {
      await exercise(browser, 'http://127.0.0.1:' + server.address().port);
      console.log(engine.name() + ' passed');
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
