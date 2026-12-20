// The one-topic lesson labs written with the lab kit (docs/adr/0113): each one is walked by touch,
// challenge by challenge, with the answers its numbers give. The generic checks (offline, fonts,
// tap targets, large text) run for them in labs.spec.ts like for every bundled lab.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = {
  equations: 'y8-l8-2-5a-solving-equations',
} as const;

const eq = (page: Page) => page.locator('#eq');
const say = (page: Page) => page.locator('#say');
async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(name.startsWith('Next') || name.startsWith('Go to') ? 700 : 300);
}
async function tap(page: Page, selector: string) {
  await touchTap(page, selector);
  await page.waitForTimeout(300);
}

for (const slug of Object.values(SLUG))
  test(`${slug} is bundled`, () => {
    expect(LAB_SLUGS).toContain(slug);
  });

test('solving equations lab: one pan tips, both stay level, split by hand, machine, practice', async ({
  page,
}) => {
  const lab = await openLab(page, SLUG.equations);
  await tap(page, '[data-block="0"]');
  await expect(eq(page)).toHaveText('3x < 19');
  await tap(page, '[data-block="3"]');
  await expect(eq(page)).toHaveText('3x = 15');
  await tap(page, '[data-cut="0"]');
  await expect(say(page)).toContainText('not equal');
  await tap(page, '[data-cut="1"]');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Keep one group on each pan');
  await expect(eq(page)).toHaveText('x = 5');
  await press(page, 'Check: put 5 back in place of x');
  await expect(page.locator('#work')).toContainText('3 × 5 + 4 = 15 + 4 = 19');
  await press(page, 'Next: one side');

  await expect(eq(page)).toHaveText('4x < 32');
  await touchDragTo(page, '[data-block="2"]', '#scale', { x: 0.5, y: 0.92 });
  await expect(eq(page)).toHaveText('4x = 24');
  await press(page, '3 groups');
  await expect(say(page)).toContainText('cut a bag');
  await press(page, '4 groups');
  await press(page, 'Keep one group on each pan');
  await press(page, 'Check: put 6 back in place of x');
  await press(page, 'Next: the machine');

  await tap(page, '[data-op="div"]');
  await expect(page.locator('#feedback')).toContainText('not the last step');
  await tap(page, '[data-op="add"]');
  await touchDragTo(page, '[data-op="div"]', '#machine', { x: 0.66, y: 0.53 });
  await press(page, 'Check: put 7 into the machine');
  await expect(page.locator('#work')).toContainText('2 × 7 − 5 = 14 − 5 = 9');
  await press(page, 'Next: practice');

  for (const [a, b, groups, x] of [
    ['0', '2', 2, 4],
    ['4', '0', 5, 7],
  ] as const) {
    await tap(page, `[data-block="${a}"]`);
    await tap(page, `[data-block="${b}"]`);
    await press(page, `${groups} groups`);
    await press(page, 'Keep one group on each pan');
    await expect(eq(page)).toHaveText(`x = ${x}`);
    await press(page, `Check: put ${x} back in place of x`);
    if (x === 7) {
      await expect(eq(page)).toContainText('cat');
      await tap(page, '[data-cat]');
      await expect(eq(page)).toHaveText('5x + 3 = 38');
    }
    await press(page, 'Next challenge');
  }
  await tap(page, '[data-op="add"]');
  await tap(page, '[data-op="div"]');
  await press(page, 'Check: put 5 into the machine');
  await press(page, 'Next challenge');
  await tap(page, '[data-block="0"]');
  await tap(page, '[data-block="2"]');
  await tap(page, '[data-cut="1"]');
  await press(page, 'Keep one group on each pan');
  await expect(eq(page)).toHaveText('2x = 14');
  await tap(page, '[data-cut="0"]');
  await press(page, 'Keep one group on each pan');
  await press(page, 'Check: put 7 back in place of x');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  expect(lab.problems).toEqual([]);
});
