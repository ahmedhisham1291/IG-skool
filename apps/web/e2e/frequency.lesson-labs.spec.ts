// The lesson lab Frequency diagrams (L8-16.1a), walked by touch: sort speeds into classes, build a
// diagram by dragging bars, read it, judge claims, gaps or no gaps.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-1-0a-frequency-diagrams';
const eq = (page: Page) => page.locator('#eq');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(300);
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(200);
}

test('frequency diagrams lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('frequency diagrams lab: sort, build, read, claims, gaps', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  // 62, 74, 70, 79, 84, 68, 80, 71, 76, 88, 73 into 60-70, 70-80, 80-90.
  await tap(page, '[data-cls="0"]');
  await tap(page, '[data-cls="1"]');
  await tap(page, '[data-cls="1"]');
  await expect(page.locator('#feedback')).toContainText('70 is not more than 70');
  for (const c of [0, 1, 2, 0, 1, 1, 1, 2, 1]) await tap(page, `[data-cls="${c}"]`);
  await expect(eq(page)).toHaveText('All 11 cars sorted');
  await expect(page.locator('#work')).toContainText('3 + 6 + 2 = 11 cars');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Next step');

  // Bars 3, 7, 6, 4 on a scale of 8: drag the first, tap the others up.
  await touchDragTo(page, '[data-bar="0"]', '#scene', { x: 0.25, y: (232 - 3 * 23.5) / 300 });
  for (const [i, n] of [
    [1, 7],
    [2, 6],
    [3, 4],
  ] as const)
    for (let k = 0; k < n; k += 1) await tap(page, `[data-bar="${i}"]`);
  await expect(eq(page)).toHaveText('Total 3 + 7 + 6 + 4 = 20 teachers');
  await press(page, 'Next step');

  await press(page, '4');
  await expect(page.locator('#feedback')).toContainText('4–7');
  await press(page, '6');
  await press(page, '5');
  await press(page, '26');
  await expect(page.locator('#work')).toContainText('7 + 6 + 9 + 4');
  await press(page, 'Next step');

  await press(page, 'True');
  await press(page, 'True');
  await press(page, 'True');
  await expect(page.locator('#feedback')).toContainText('cannot say exactly');
  await press(page, 'Can’t tell');
  await press(page, 'False');
  await expect(eq(page)).toHaveText('All four claims checked');
  await press(page, 'Next step');

  for (const counted of [true, false, true, false]) {
    await press(page, counted ? 'Counted: gaps' : 'Measured: bars touch');
    await press(page, 'Next card');
  }
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  expect(lab.problems).toEqual([]);
});
