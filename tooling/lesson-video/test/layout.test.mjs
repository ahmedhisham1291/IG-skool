import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { checkLayout, midToneShare } from '../src/layout-run.mjs';
import { parseScript } from '../src/script.mjs';
import { plan } from '../src/timing.mjs';

test('the mid-tone share counts grey levels 80 to 176', () => {
  assert.equal(midToneShare(Uint8Array.from([0, 79, 80, 128, 176, 177, 255, 245])), 3 / 8);
});

// Needs Chrome: runs where CHROMIUM_PATH is set (the CI content-pipeline job, a computer).
test(
  'the layout check finds each defect once and passes a clean scene',
  { skip: !process.env.CHROMIUM_PATH },
  async () => {
    const { openPage } = await import('../src/browser.mjs');
    const dir = new URL('../fixtures/layout/video/', import.meta.url);
    const scenes = parseScript(await readFile(new URL('script.md', dir), 'utf8'));
    const { browser, page, cdp } = await openPage(
      await readFile(new URL('scenes.js', dir), 'utf8'),
    );
    try {
      const r = await checkLayout({ page, cdp, planned: plan(scenes), slug: 'fixture' });
      const rules = (scene) =>
        r.findings
          .filter((f) => f.scene === scene)
          .map((f) => `${f.rule} ${f.what}`)
          .sort();
      assert.deepEqual(rules(1), [
        'line_through_text "Crossed" / line at 400,600',
        'past_the_frame "Past the edge"',
        'plain_seconds_step "Late"',
        'text_over_shape "Over a box" / div at 740,480',
        'text_over_text "First words" / "Second words"',
        'text_too_small "tiny"',
        'text_under_shape "Hidden" / circle at 1400,600',
        'text_under_shape "Lid" / div at 1100,760',
        'text_under_shape "Under a box" / div at 980,400',
      ]);
      assert.deepEqual(rules(2), [], 'a clean scene passes');
      assert.deepEqual(
        r.allowed.map((f) => [f.scene, f.rule, f.allowed]),
        [
          [2, 'text_under_shape', 'a card that hides the answer'],
          [2, 'line_through_text', 'a strike-through'],
        ],
      );
    } finally {
      await browser.close();
    }
  },
);
