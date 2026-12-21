// The lesson lab Choosing a chart (L8-16.5a), walked by touch: pick the chart for seven slides,
// then fix a line that joins categories.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchTap } from './lab-helpers';

const SLUG = 'y8-16-5-0a-choosing-a-chart';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(150);
}
async function chart(page: Page, id: string) {
  await touchTap(page, `[data-chart="${id}"]`);
  await page.waitForTimeout(200);
}

test('choosing a chart lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('choosing a chart lab: seven slides and the line mistake', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);
  await chart(page, 'pie');
  await expect(fb(page)).toContainText('A pie chart shows the parts of one whole');
  const answers = ['time', 'dual', 'compound', 'pie', 'scatter', 'freq', 'stem'];
  for (const [i, id] of answers.entries()) {
    await chart(page, id);
    await press(page, i < answers.length - 1 ? 'Next slide' : 'Finish the slides');
  }
  await expect(eq(page)).toHaveText('Seven slides, seven different charts');
  await press(page, 'Next step');

  await press(page, 'Reorder the clubs and watch the line');
  await press(page, 'The scale must start at 10');
  await expect(fb(page)).toContainText('halfway between Chess and Drama');
  await press(page, 'The line joins categories');
  await expect(eq(page)).toHaveText('A bar chart: one bar for each club');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":8,"total":8}');
  expect(lab.problems).toEqual([]);
});
