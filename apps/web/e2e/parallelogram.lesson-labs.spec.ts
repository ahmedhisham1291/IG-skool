// The lesson lab Area of a parallelogram (L8-15.2a), played by touch: slide a triangle, lean the
// shape, match the units, find a missing base, and the eight questions with their usual mistakes.
import { expect, test, type Page } from '@playwright/test';

import { touchDragTo } from './lab-helpers';
import { openPlainLab } from './plain-lab';

const SLUG = 'y8-15-2-0a-area-of-a-parallelogram';
/** Drags a piece by whole squares: a square is 34 of the drawing's 360 units. */
const drag = (page: Page, id: string, squares: number) =>
  touchDragTo(page, `[data-h="${id}"]`, '#scene', { dx: (squares * 34) / 360 });

test('slide and lean', async ({ page }) => {
  const lab = await openPlainLab(page, SLUG);
  await expect(page.locator('#eq')).toHaveText('Area = ?');
  await drag(page, 'tri', 2);
  await expect(page.locator('#eq')).toHaveText('Area = ?');
  await drag(page, 'tri', 3);
  await expect(page.locator('#eq')).toHaveText('5 × 3 = 15 cm²');
  await lab.tap('Next shape');
  for (let i = 0; i < 3; i += 1) await lab.tap('Slide right');
  await expect(page.locator('#eq')).toHaveText('3 × 4 = 12 cm²');
  await lab.tap('Next shape');
  await drag(page, 'tri', 4);
  await expect(page.locator('#eq')).toHaveText('4 × 5 = 20 cm²');

  await lab.tap('Next: Lean');
  await drag(page, 'top', 2);
  await expect(page.locator('#eq')).toHaveText('5 × 3 = 15 cm²');
  await drag(page, 'top', -1);
  await expect(lab.feedback).toContainText('did not change');
  await lab.fits();
  await lab.tap('Move up');
  await expect(lab.feedback).toContainText('5 × 4 = 20');
  await lab.tap('Move up');
  await drag(page, 'base', -1);
  await expect(lab.feedback).toContainText('4 × 5 is 20 too');
  await lab.fits();
});

test('units and a missing base', async ({ page }) => {
  const lab = await openPlainLab(page, SLUG);
  await lab.step('units');
  await lab.tap('Multiply 5 × 20');
  await expect(lab.feedback).toContainText('100');
  await lab.tap('Change 20 mm to cm');
  await lab.answer(100, 'The height in cm is 2');
  await lab.answer(7, 'Not yet');
  await lab.answer(10, 'Correct');
  await lab.tap('Next: Base');
  await drag(page, 'len', 4);
  await expect(page.locator('#eq')).toHaveText('24 ÷ 4 = 6 cm');
  await lab.tap('Next shape');
  for (let i = 0; i < 5; i += 1) await lab.tap('Longer base');
  await expect(page.locator('#eq')).toHaveText('35 ÷ 5 = 7 cm');
  await lab.tap('Next shape');
  await drag(page, 'len', 4);
  await lab.tap('Next: Practice');
  await lab.fits();
});

test('the eight questions, wrong then right, and Reset asks first', async ({ page }) => {
  const lab = await openPlainLab(page, SLUG);
  await lab.step('practice');
  const questions = [
    [9, 'triangle', 18],
    [45, 'sloping side', 36],
    [14, 'triangle', 28],
    [135, 'same mistake', 13.5],
    [252, 'You multiplied', 7],
    [0.9, 'divided by 20', 9],
    [10, 'its unit is not m', 0.1],
    [1500, 'its unit is not km', 2400],
  ] as const;
  for (const [i, [wrong, why, right]] of questions.entries()) {
    await lab.tap('Hint');
    await expect(lab.feedback).not.toBeEmpty();
    await lab.answer(wrong, why);
    await lab.answer(right, 'Correct');
    if (i < questions.length - 1) await lab.tap('Next question');
  }
  await expect(lab.feedback).toContainText('All 8 done');
  await lab.ends(8);
  await lab.step('slide');
  await lab.step('practice');
  await expect(lab.feedback).toContainText('All 8 done');
  await lab.tap('Reset');
  await expect(lab.feedback).toContainText('All 8 done');
  await lab.tap('Clear all?');
  await expect(page.locator('#eq')).toHaveText('Area = ?');
});
