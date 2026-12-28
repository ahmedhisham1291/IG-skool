// The lesson lab "The sleeping mummy" (L9-7.3a), walked by touch: the prefix wall, the journey from
// nanometres to terametres, a label, four challenges, six pairs and the mummy.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-7-3-0a-large-and-small-units';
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

test('units lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('units lab: prefixes, journey, label, practice and the mummy', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);

  // Step 1: five prefixes find their powers.
  await tap(page, '[data-wall="nano"]');
  await expect(feedback(page)).toContainText('Look at the other side');
  await tap(page, '[data-wall="giga"]');
  await expect(feedback(page)).toContainText('one billion');
  for (const name of ['mega', 'nano', 'tera', 'micro', 'giga'])
    await tap(page, `[data-wall="${name}"]`);
  await expect(eq(page)).toHaveText('All eight are in their places');
  await press(page, 'Next step');

  // Step 2: pull to Mm, then to µm, then count the steps.
  await touchDragTo(page, '[data-zoom="k"]', '#scene', { x: 114 / 360, y: 250 / 300 });
  await expect(feedback(page)).toContainText('Small m is milli');
  await touchDragTo(page, '[data-zoom="k"]', '#scene', { x: 246 / 360, y: 250 / 300 });
  await expect(feedback(page)).toContainText('A megametre!');
  await touchDragTo(page, '[data-zoom="k"]', '#scene', { x: 70 / 360, y: 250 / 300 });
  await expect(feedback(page)).toContainText('A micrometre');
  await answer(page, 3);
  await answer(page, 1000);
  await press(page, '1000');
  await expect(feedback(page)).toContainText('from m to mm');
  await press(page, '1 000 000');
  await press(page, 'Next step');

  // Step 3: the label of the megalitre.
  await press(page, 'capacity');
  await press(page, 'mL');
  await expect(feedback(page)).toContainText('Small m is milli');
  await press(page, 'ML');
  await press(page, '1 000 000 L');
  await press(page, '10⁶ L');
  await expect(eq(page)).toHaveText('1 ML = one million litres');
  await press(page, 'Next step');

  // Practice 1 to 4.
  await answer(page, 100);
  await answer(page, 1000);
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="mm"]');
  await expect(feedback(page)).toContainText('Is there a smaller one?');
  await tap(page, '[data-pick="nm"]');
  await press(page, 'Next challenge');
  await tap(page, '[data-pick="Mm"]');
  await expect(feedback(page)).toContainText('Run!');
  await tap(page, '[data-pick="mm"]');
  await press(page, 'Next challenge');
  await answer(page, 1000);
  await expect(page.locator('#found')).toContainText('The museum is ready!');
  await press(page, 'Do not wake the mummy');

  // The mummy: one right answer, read from the two cards, then three wrong ones.
  const LETTERS = ['n', 'µ', 'm', 'c', '', 'k', 'M', 'G', 'T'];
  const compare = async (right: boolean) => {
    const size = async (id: string) => {
      const words = (await page.locator(`[data-mum="${id}"]`).textContent()) ?? '';
      const unit = /\d ([A-Za-zµ]+)/.exec(words)?.[1] ?? '';
      return LETTERS.indexOf(unit.slice(0, -1));
    };
    const larger = (await size('a')) > (await size('b')) ? 'a' : 'b';
    await tap(page, `[data-mum="${right ? larger : larger === 'a' ? 'b' : 'a'}"]`);
  };
  await compare(true);
  await expect(feedback(page)).toContainText('Yes:');
  for (let i = 0; i < 3; i += 1) {
    await compare(false);
    await expect(feedback(page)).toContainText('Boom!');
  }
  await expect(eq(page)).toHaveText('1 of 4 right');
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
  expect((await lab.messages()).length).toBeGreaterThan(0);
});
