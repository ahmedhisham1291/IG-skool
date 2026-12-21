// The lesson lab Comparing pie charts (L8-16.4a), walked by touch: build a pie chart from
// frequencies, read a number from an angle, the same angle in two pies, share against number, and
// when a pie chart fits.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-4-0a-comparing-pie-charts';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string, times = 1) {
  for (let i = 0; i < times; i += 1) {
    const b = page.getByRole('button', { name, exact: true }).first();
    await b.scrollIntoViewIfNeeded();
    await b.tap();
    await page.waitForTimeout(120);
  }
}

test('comparing pie charts lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('comparing pie charts lab: build, read, same angle, share, when', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  // Basketball 90°: drag the edge to the right of the centre (180, 162).
  await touchDragTo(page, '[data-edge="0"]', '#scene', { x: 300 / 360, y: 162 / 300 });
  await expect(eq(page)).toHaveText('Basketball: 90°');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Check this sector');
  // Football 144°: 6° and 23 taps of 6°.
  await touchTap(page, '[data-edge="1"]');
  await press(page, '+ 6°', 22);
  await expect(eq(page)).toHaveText('Football: 144°');
  await press(page, 'Check this sector');
  await press(page, '+ 6°', 1);
  await press(page, 'Check this sector');
  await expect(fb(page)).toContainText('12 ÷ 60 × 360°');
  await press(page, '+ 6°', 10);
  await expect(eq(page)).toHaveText('Swimming: 72°');
  await press(page, 'Check this sector');
  await expect(eq(page)).toHaveText('The angles add up to 360°');
  await expect(page.locator('#work')).toContainText('Tennis: 360° − 306° = 54°');
  await press(page, 'Next step');

  await press(page, '120');
  await expect(fb(page)).toContainText('the angle, not the number');
  await press(page, '30');
  await press(page, 'Next step');

  await press(page, 'The same');
  await press(page, 'School B');
  await expect(eq(page)).toHaveText('A: 60, B: 120');
  await press(page, 'Next step');

  await press(page, 'School A');
  await expect(fb(page)).toContainText('not the bigger number');
  await press(page, 'School B');
  await press(page, 'School A');
  await expect(eq(page)).toHaveText('B has more walkers; A has the bigger share');
  await press(page, 'Next step');

  for (const pie of [true, false, true, false])
    await press(page, pie ? 'Pie chart fits' : 'Not a pie chart');
  await expect(eq(page)).toHaveText('All four sorted');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":6,"total":6}');
  expect(lab.problems).toEqual([]);
});
