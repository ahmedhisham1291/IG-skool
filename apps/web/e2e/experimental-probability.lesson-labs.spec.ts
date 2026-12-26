// The lesson lab Experimental probability (L8-13.2a), walked by touch: throws in three stages with
// the marker, two dice, made-up results, five practice cases, the kid's own dice. The lab's throws
// are random: this test alone gives the page a repeatable Math.random.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo } from './lab-helpers';

const SLUG = 'y8-13-2-0a-experimental-probability';
const feedback = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(80);
}
/** Drags the marker to a value of the scale (0 to 1) and checks it. */
async function marker(page: Page, value: number) {
  await touchDragTo(page, '[data-marker]', '#scene', { x: (28 + 304 * value) / 360, y: 0.5 });
  await press(page, 'Check the marker');
}

test('experimental probability lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('experimental probability lab: throw, two dice, judge, place, my dice', async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    let s = 20261226;
    Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647;
  });
  const lab = await openLab(page, SLUG);
  let sofar = 0;
  for (const [name, n] of [
    ['Throw the dice 10 times', 10],
    ['Throw 40 more', 50],
    ['Throw 250 more', 300],
  ] as const) {
    await press(page, name);
    const sixes = Number(/(\d+) six/.exec(await page.locator('#say').innerText())![1]);
    expect(sixes).toBeGreaterThanOrEqual(sofar);
    sofar = sixes;
    if (n === 10) {
      await marker(page, 0.95);
      await expect(feedback(page)).toContainText(`work out ${sixes} ÷ 10`);
      expect(await smallTargets(page)).toEqual([]);
    }
    await marker(page, sixes / n);
    await expect(feedback(page)).toContainText(`${sixes}/${n} = `);
  }
  await expect(feedback(page)).toContainText('usually settles near');
  await press(page, 'Next case');

  await press(page, 'Throw A 50 times');
  await press(page, 'A may be biased');
  await expect(feedback(page)).toContainText('Too few throws');
  for (let i = 0; i < 5; i += 1) await press(page, 'Throw A 50 times');
  for (let i = 0; i < 6; i += 1) await press(page, 'Throw B 50 times');
  await press(page, 'A may be biased');
  if (await page.getByRole('button', { name: 'B may be biased' }).isVisible())
    await press(page, 'B may be biased');
  await expect(feedback(page)).toContainText('not similar');
  await press(page, 'Next case');

  await press(page, "Omar's");
  await expect(feedback(page)).toContainText('very similar');
  await press(page, "Layla's");
  await expect(feedback(page)).toContainText('may have made up');
  await press(page, 'Next case');

  await marker(page, 0.19);
  await expect(feedback(page)).toContainText('Add those three frequencies');
  await marker(page, 0.54);
  await expect(feedback(page)).toContainText('36 + 38 + 34 = 108');
  await press(page, 'Next case');
  await marker(page, 0.7);
  await marker(page, 0.55);
  await expect(feedback(page)).toContainText('11/20 = 0.55');
  await press(page, 'Next case');
  await marker(page, 0.67);
  await expect(feedback(page)).toContainText('134/200 = 0.67');
  await press(page, 'Next case');
  await press(page, 'No: 0.45 is not similar to 0.3');
  await press(page, 'Yes: 0.305 is very similar to 0.3');
  await press(page, 'Next case');
  await press(page, 'It may be biased: a 6 has 0.232');
  expect(await lab.messages()).toContain('{"type":"lab-progress","done":8,"total":8}');

  await press(page, 'Test my own dice');
  await press(page, 'I threw a 6');
  await press(page, 'Is my dice unbiased?');
  await expect(feedback(page)).toContainText('Only 1 throw so far');
  await expect(page.locator('#work')).toContainText('P(6) = 1/1 = 1');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
});
