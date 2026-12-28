// The lesson lab Complementary events (L8-13.1a), walked by touch: lift a slice, not win is not
// lose, the gap in the table, five practice wheels, free play.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, passTimeUntil, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-13-1-0a-complementary-events';
const eq = (page: Page) => page.locator('#eq');
const say = (page: Page) => page.locator('#say');
const feedback = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(150);
}
async function lift(page: Page, name: string) {
  await touchTap(page, `[data-slice="${name}"]`);
  await page.waitForTimeout(150);
}

test('complementary events lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('complementary events lab: lift, not win, the gap, practice, free play', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  await expect(eq(page)).toHaveText('P(not gold) = ?');
  // A slice that belongs to the event must stay on the wheel.
  await lift(page, 'green');
  await expect(say(page)).toContainText('"green" is part of "not gold"');
  await lift(page, 'green');
  await touchDragTo(page, '[data-slice="gold"]', '#wheel', { x: 0.95, y: 0.1 });
  await expect(say(page)).toContainText('everything left on the wheel is "not gold"');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, '0.95');
  await expect(feedback(page)).toContainText('0.15 + 0.95 = 1.1');
  await expect(feedback(page)).toContainText('would not fit');
  await press(page, '0.75');
  await expect(feedback(page)).toContainText('a hole of 0.1');
  await press(page, '0.85');
  await expect(eq(page)).toHaveText('P(not gold) = 0.85');
  await expect(page.locator('#prizes')).toHaveText('1 of 8');
  await press(page, 'Spin the arrow');
  await passTimeUntil(page, say(page).filter({ hasText: 'It stopped on' }));
  await expect(say(page)).toContainText('It stopped on', { timeout: 5000 });
  await press(page, 'Next prize');

  await lift(page, 'draw');
  await press(page, '0.5');
  await expect(feedback(page)).toContainText('0.7 + 0.5 = 1.2');
  await press(page, '0.3');
  await expect(page.locator('#work')).toContainText('= 1 − 0.5 − 0.2');
  await press(page, 'Next prize');

  await lift(page, 'yellow');
  await press(page, '65%');
  await expect(feedback(page)).toContainText('a hole of 20%');
  await press(page, '85%');
  await press(page, 'Next prize');

  for (const [slices, answer] of [
    [['not full'], '38%'],
    [['blue'], '0.76'],
    [['win', 'draw'], '0.4'],
    [['lose'], '0.6'],
    [['stars'], '72%'],
  ] as const) {
    for (const s of slices) await lift(page, s);
    await press(page, answer);
    await expect(feedback(page)).toContainText('the wheel is full');
    if (answer !== '72%') await press(page, 'Next prize');
  }
  await expect(say(page)).toContainText('The giant camel is yours');
  expect(await lab.messages()).toContain('{"type":"lab-progress","done":8,"total":8}');

  await page.getByRole('tab', { name: /Free play/ }).tap();
  await touchDragTo(page, '[data-edge]', '#wheel', { x: 0.84, y: 0.5 });
  await expect(eq(page)).toHaveText('P(gold) = 0.25');
  await expect(feedback(page)).toContainText('Four equal parts');
  await press(page, 'Show percentages');
  await expect(eq(page)).toHaveText('P(gold) = 25%');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
});
