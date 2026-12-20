// The lesson lab Multiplying decimals (L8-4.2a), walked by touch: estimate on the rounding rulers,
// multiply without the points, slide the digits to place the point, check with the estimate.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-4-2-0a-multiplying-decimals';
const eq = (page: Page) => page.locator('#eq');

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
/** Rounds both numbers, multiplies, and drags the digits until the answer reads `target`. */
async function solve(page: Page, a: string, b: string, target: string) {
  await tap(page, `[data-round="a-${a}"]`);
  await tap(page, `[data-round="b-${b}"]`);
  const multiply = page.getByRole('button', { name: /^Multiply without the points/ });
  await multiply.scrollIntoViewIfNeeded();
  await multiply.tap();
  await page.waitForTimeout(300);
  const now = Number((await eq(page).innerText()).split('= ').at(-1));
  const cols = Math.round(Math.log10(now / Number(target)));
  if (cols) await touchDragTo(page, '[data-strip]', '#scene', { dx: (cols * 44) / 360 });
  await expect(eq(page)).toHaveText(new RegExp(`= ${target.replace('.', '\\.')}$`));
  await press(page, 'Check with the estimate');
}

test('multiplying decimals lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('multiplying decimals lab: slide, estimate, place the point, fix the mistake, practice', async ({
  page,
}) => {
  const lab = await openLab(page, SLUG);
  await tap(page, '[data-card="a"]');
  await expect(eq(page)).toHaveText('0.4 × 3 = 1.2');
  await tap(page, '[data-card="b"]');
  await expect(eq(page)).toHaveText('0.4 × 0.3 = 0.12');
  await press(page, 'Try one yourself');
  await tap(page, '[data-strip]');
  await expect(eq(page)).toHaveText('0.4 × 0.03 = 0.012');
  await press(page, 'Next: the cloth');

  await tap(page, '[data-round="a-high"]');
  await expect(page.locator('#say')).toContainText('nearer');
  await solve(page, 'low', 'high', '85.0');
  await expect(page.locator('#work')).toContainText('85 is close to the estimate 90');
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'Next: the oranges');

  await tap(page, '[data-round="a-high"]');
  await tap(page, '[data-round="b-low"]');
  await page.getByRole('button', { name: /^Multiply without the points/ }).tap();
  await expect(eq(page)).toHaveText('18.5 × 2.3 = 425.5');
  await touchDragTo(page, '[data-strip]', '#scene', { dx: 44 / 360 });
  await expect(eq(page)).toHaveText('18.5 × 2.3 = 42.55');
  await press(page, 'Check with the estimate');
  await press(page, 'Next: practice');

  for (const [a, b, target] of [
    ['low', 'low', '21.42'],
    ['low', 'low', '0.128'],
    ['high', 'low', '2.88'],
    ['high', 'low', '3.300'],
  ] as const) {
    await solve(page, a, b, target);
    if (target !== '3.300') await press(page, 'Next challenge');
  }
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');
  expect(lab.problems).toEqual([]);
});
