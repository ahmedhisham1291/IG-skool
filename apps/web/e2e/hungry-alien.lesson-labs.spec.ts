// The lesson lab "The hungry alien" (L9-7.3b), walked by touch: the point pulled to the right and to
// the left, multiply or divide, four challenges, orders for the alien.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-7-3-0b-converting-large-and-small-units';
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
async function answer(page: Page, n: number) {
  for (const d of String(n)) await press(page, d === '.' ? 'Decimal point' : d, 60);
  await press(page, 'Check');
}

test('converting units lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('converting units lab: the point, the way, practice and the alien', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);
  const place = (k: number) => ({ x: (18 + k * 36) / 360, y: 172 / 300 });

  // Step 1: 3 places are not enough, 6 are right.
  await touchDragTo(page, '[data-point="p"]', '#scene', place(4));
  await expect(feedback(page)).toContainText('3 places');
  await touchDragTo(page, '[data-point="p"]', '#scene', place(7));
  await expect(eq(page)).toHaveText('2.4 Mm = 2 400 000 m');
  await press(page, 'Next step');

  // Step 2: to the left.
  await touchDragTo(page, '[data-point="p"]', '#scene', place(6));
  await expect(feedback(page)).toContainText('3 places');
  await touchDragTo(page, '[data-point="p"]', '#scene', place(3));
  await expect(eq(page)).toHaveText('36 000 µm = 0.036 m');
  await press(page, 'Next step');

  // Step 3: divide, multiply, divide, multiply.
  await press(page, '× multiply');
  await expect(feedback(page)).toContainText('We need fewer of them');
  await press(page, '÷ divide');
  await press(page, '× multiply');
  await press(page, '÷ divide');
  await press(page, '× multiply');
  await expect(eq(page)).toHaveText('Large to small ×, small to large ÷');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 65);
  await expect(feedback(page)).toContainText('One more place');
  await answer(page, 6.5);
  await press(page, 'Next challenge');
  await answer(page, 80);
  await answer(page, 800);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="mul"]');
  await expect(feedback(page)).toContainText('do not multiply');
  await tap(page, '[data-pick="div"]');
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="r75"]');
  await expect(feedback(page)).toContainText('the slowest');
  await tap(page, '[data-pick="r15"]');
  await expect(page.locator('#found')).toContainText('The poster is ready!');
  await press(page, 'Feed the alien');

  // The alien: one right order, read from the counter, then three wrong ones.
  const serve = async (n: number) => {
    for (const d of String(n)) await press(page, d === '.' ? 'Decimal point' : d, 60);
    await press(page, 'Serve');
  };
  const words = (await page.locator('#scene').textContent()) ?? '';
  const [, amount = '', from = ''] = /([\d .]+) (kg|g|mg|km|m|cm|L|mL|cL) of/.exec(words) ?? [];
  const n = Number(amount.replace(/ /g, ''));
  const to = ((await page.locator('#act').textContent()) ?? '').replace(/ /g, '');
  // The longer names first: `mL` must not be read as `m` (CI on main, 28 December 2026).
  const target = /=\??(kg|mg|km|cm|mL|cL|g|m|L)/.exec(to)?.[1] ?? '';
  const size: Record<string, number> = {
    kg: 1000,
    g: 1,
    mg: 0.001,
    km: 1000,
    m: 1,
    cm: 0.01,
    L: 1,
    mL: 0.001,
    cL: 0.01,
  };
  await serve(Number(((n * (size[from] ?? 0)) / (size[target] ?? 1)).toPrecision(6)));
  await expect(feedback(page)).toContainText('Yum!');
  for (let i = 0; i < 3; i += 1) {
    await serve(1);
    await expect(feedback(page)).toContainText('Burp!');
  }
  await expect(eq(page)).toHaveText('1 of 4 orders right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
