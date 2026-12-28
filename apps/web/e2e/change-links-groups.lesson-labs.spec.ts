// The lesson lab "Choosing a chart: change, links and groups" (L8-16.5c), walked by touch: the bean plant,
// one dot for each student, the scores on their stems, the four challenges and the reaction game.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, passTimeUntil, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-16-5-0c-choosing-a-chart-change-links-and-groups';
const feedback = (page: Page) => page.locator('#feedback');
const eq = (page: Page) => page.locator('#eq');

async function press(page: Page, name: string, wait = 250) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(wait);
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(150);
}

test('change, links and groups lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('change, links and groups lab: three slides, practice and the reaction game', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);
  // The heights 1, 4, 6, 12, 15 on a scale of 16: tap the first, drag the others.
  await tap(page, '[data-bean="0"]');
  for (const [i, v] of [
    [1, 4],
    [2, 6],
    [3, 12],
    [4, 15],
  ] as const)
    await touchDragTo(page, `[data-bean="${i}"]`, '#scene', {
      x: (48 + ((i + 0.5) / 5) * 296) / 360,
      y: (236 - (v / 16) * 190) / 300,
    });
  await expect(eq(page)).toHaveText('Tap the steepest line');
  expect(await smallTargets(page)).toEqual([]);
  await tap(page, '[data-piece="0"]');
  await expect(feedback(page)).toContainText('There it grew 3 cm');
  await tap(page, '[data-piece="2"]');
  await expect(eq(page)).toHaveText('Week 3 to week 4: +6 cm');
  await press(page, 'Next step');

  await press(page, 'Put the dot here');
  await expect(feedback(page)).toContainText('go across to 140');
  for (const [h, j] of [
    [140, 150],
    [150, 170],
    [155, 165],
    [160, 190],
    [170, 200],
  ] as const) {
    await touchDragTo(page, '[data-dot="dot"]', '#scene', {
      x: (56 + ((h - 135) / 40) * 286) / 360,
      y: (236 - ((j - 140) / 65) * 186) / 300,
    });
    if (h === 155) {
    }
    await press(page, 'Put the dot here');
  }
  await press(page, 'Taller students always jump further');
  await expect(feedback(page)).toContainText('Hussein is taller than Rehab');
  await press(page, 'Taller students mostly jump further');
  await press(page, 'Next step');

  // 23, 8, 31, 27, 15, 35, 23, 12.
  await touchDragTo(page, '[data-card="card"]', '#scene', { x: 0.5, y: 198 / 300 });
  await expect(feedback(page)).toContainText('23: stem 2, leaf 3');
  await tap(page, '[data-row="1"]');
  await expect(feedback(page)).toContainText('8 has no tens');
  for (const r of [0, 3, 2, 1]) await tap(page, `[data-row="${r}"]`);
  expect(await smallTargets(page)).toEqual([]);
  for (const r of [3, 2, 1]) await tap(page, `[data-row="${r}"]`);
  await press(page, 'Put the leaves in order');
  await press(page, '2 | 7 means 72 marks');
  await expect(feedback(page)).toContainText('two tens');
  await press(page, '2 | 7 means 27 marks');
  await press(page, 'Next step');

  await press(page, 'Scatter graph');
  await expect(feedback(page)).toContainText(
    'two measurements together. Is that the question here?',
  );
  for (const t of [
    'Time series graph',
    'Scatter graph',
    'Frequency diagram',
    'Stem-and-leaf diagram',
  ])
    await press(page, t);
  await press(page, 'Next challenge');
  await press(page, '8');
  await press(page, 'Check');
  await expect(feedback(page)).toContainText('is a rise of 8');
  await press(page, '1');
  await press(page, '1');
  await press(page, 'Check');
  await press(page, 'Next challenge');
  await press(page, 'A: the frequency diagram');
  await expect(feedback(page)).toContainText('hides the exact scores');
  await press(page, 'B: the stem-and-leaf diagram');
  await press(page, 'Next challenge');
  expect(await smallTargets(page)).toEqual([]);
  await touchDragTo(page, '[data-kid="kid"]', '#scene', { x: 0.5, y: 0.5 });
  await expect(feedback(page)).toContainText('play both');
  await touchDragTo(page, '[data-kid="kid"]', '#scene', { x: 90 / 360, y: 0.5 });
  for (const z of ['01', '11', '00']) await tap(page, `[data-zone="${z}"]`);
  await expect(page.locator('#found')).toHaveText('All 7 done. The slides are perfect!');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');

  await press(page, 'Now be fast');
  await press(page, 'Start', 100);
  await press(page, 'Wait for green...', 100);
  await expect(feedback(page)).toContainText('Too early');
  for (let k = 0; k < 3; k += 1) {
    await press(page, 'Start', 50);
    const go = page.getByRole('button', { name: 'TAP!', exact: true });
    await passTimeUntil(page, go);
    await go.tap({ timeout: 5000 });
  }
  await expect(eq(page)).toHaveText('Try 4 of 8');
  await press(page, 'Where are most of them?');
  await expect(page.locator('#hintline')).toHaveText('Frequency diagram');
  await press(page, 'What are my exact times?');
  await expect(page.locator('#hintline')).toHaveText('Stem-and-leaf diagram');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
});
