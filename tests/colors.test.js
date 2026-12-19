import { test } from 'node:test';
import assert from 'node:assert/strict';
import { palettes, tokens, contrast, toCSS } from '@sduddupudi/palettekit';
import { checks } from '../demo/checks.js';

test('contrast is symmetric and compares unrounded ratios', () => {
  assert.equal(contrast('#ffffff', '#000000'), 21);
  assert.equal(contrast('#777777', '#777777'), 1);
  assert.equal(contrast('#ffffff', '#777777'), contrast('#777777', '#ffffff'));
  assert.ok(contrast('#ffffff', '#767676') >= 4.5);
  assert.ok(contrast('#ffffff', '#777777') < 4.5);
  assert.throws(() => contrast('#fff', 'black'), TypeError);
});

test('the CSS export uses the same ten tokens as the JS API', () => {
  assert.deepEqual(tokens(), tokens('ocean', 'light'));
  assert.equal(tokens().accent, '#1554bc');
  assert.equal(tokens('ocean', 'dark').accent, '#8cc7ff');
  assert.equal(toCSS(tokens()).match(/--pk-/g).length, 10);
  assert.throws(() => tokens('__proto__'), RangeError);
  assert.throws(() => tokens('ocean', 'system'), RangeError);
  assert.throws(() => toCSS({ ink: '#aaaaaa;}' }), TypeError);
});

for (const name of Object.keys(palettes)) {
  for (const mode of ['light', 'dark']) {
    test(name + ' / ' + mode + ' meets 4.5:1 for all supported text pairs', () => {
      const colors = tokens(name, mode);
      const scores = checks(colors);
      assert.equal(scores.length, 18);
      for (const { text, background, ratio } of scores) {
        assert.ok(ratio >= 4.5, text + ' on ' + background + ' measured ' + ratio);
      }
    });
  }
}
