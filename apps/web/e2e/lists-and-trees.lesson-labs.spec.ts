// The lesson lab Lists and tree diagrams (L8-13.1c), walked by touch: every path of two coins and
// of three, the cards, five practice lists (two with gaps), the coin game.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo, touchTap } from './lab-helpers';

const SLUG = 'y8-13-1-0c-lists-and-tree-diagrams';
const eq = (page: Page) => page.locator('#eq');
const feedback = (page: Page) => page.locator('#feedback');
const found = (page: Page) => page.locator('#found');
const NAMES: Record<string, string> = { H: 'Head', T: 'Tail', R: 'Red', B: 'Blue' };

async function press(page: Page, name: string) {
  const b = page.getByRole('button', { name, exact: true }).first();
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await page.waitForTimeout(60);
}
/** Walks one path of the tree with the buttons, or lays one number with the cards. */
async function make(page: Page, outcome: string) {
  for (const part of outcome)
    if (NAMES[part]) await press(page, NAMES[part]);
    else await touchTap(page, `[data-card="${part}"]`);
  await page.waitForTimeout(720);
}
/** Marks the outcomes in the list, checks them and chooses the probability. */
async function answer(page: Page, outcomes: string[], probability: string) {
  await press(page, 'I have them all');
  for (const o of outcomes) await press(page, o);
  await press(page, 'Check');
  await press(page, probability);
  await expect(feedback(page)).toContainText('equally likely');
}

test('lists and tree diagrams lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('lists and tree diagrams lab: paths, cards, gaps, the game', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  // The first path is walked by dragging the cat: up to H, then down to T.
  await touchDragTo(page, '[data-cat]', '#scene', { x: 165 / 360, y: 82 / 300 });
  await expect(eq(page)).toHaveText('Path: H');
  await touchDragTo(page, '[data-cat]', '#scene', { x: 290 / 360, y: 118 / 300 });
  await expect(found(page)).toHaveText('Your list: 1 outcome');
  await page.waitForTimeout(720);
  expect(await smallTargets(page)).toEqual([]);
  await press(page, 'I have them all');
  await expect(feedback(page)).toContainText('3 outcomes are missing');
  await make(page, 'TH');
  await expect(page.locator('#say')).toContainText('Two different outcomes');
  await make(page, 'TH');
  await expect(feedback(page)).toContainText('in your list already');
  await make(page, 'HH');
  await make(page, 'TT');
  await press(page, 'I have them all');
  await press(page, 'HH');
  await press(page, 'Check');
  await expect(feedback(page)).toContainText('HH does not belong');
  await press(page, 'HH, marked');
  await press(page, 'HT');
  await press(page, 'TH');
  await press(page, 'Check');
  await press(page, '1/3');
  await expect(feedback(page)).toContainText('not equally likely');
  await press(page, '2/4');
  await expect(page.locator('#work')).toContainText('= 2/4 = 1/2');
  await press(page, 'Next piece');

  for (const o of ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT']) await make(page, o);
  await answer(page, ['HTT', 'THT', 'TTH'], '3/8');
  await press(page, 'Next piece');

  await touchTap(page, '[data-card="4"]');
  await touchTap(page, '[data-card="4"]');
  await expect(feedback(page)).toContainText('only one card with a 4');
  await make(page, '79');
  for (const o of ['497', '749', '794', '947', '974']) await make(page, o);
  await answer(page, ['749', '794', '947', '974'], '4/6');
  await press(page, 'Next piece');

  for (const o of ['15', '16', '19', '51', '56', '59', '61', '65', '69', '91', '95', '96'])
    await make(page, o);
  await answer(page, ['19', '59', '69', '91', '95', '96'], '6/12');
  await press(page, 'Next piece');
  for (const o of ['RRR', 'RRB', 'RBR', 'RBB', 'BRR', 'BRB', 'BBR', 'BBB']) await make(page, o);
  await answer(page, ['RRR', 'BBB'], '2/8');
  await press(page, 'Next piece');
  for (const o of ['HTHH', 'HTTH', 'THHT', 'TTHT']) await make(page, o);
  expect(await smallTargets(page)).toEqual([]);
  await answer(page, ['HHHT', 'HHTH', 'HTHH', 'THHH'], '4/16');
  await press(page, 'Next piece');
  for (const o of ['23', '24', '29', '32', '34', '39', '42', '43', '49', '92', '93', '94'])
    await make(page, o);
  await answer(page, ['24', '32', '34', '42', '92', '94'], '6/12');
  await press(page, 'Next piece');
  for (const o of ['136', '361', '614']) await make(page, o);
  await answer(page, ['134', '136', '143', '146', '163', '164'], '6/24');
  expect(await lab.messages()).toContain('{"type":"lab-progress","done":8,"total":8}');

  await press(page, 'Go to the game');
  await press(page, 'Throw the coins');
  await expect(page.locator('#hintline')).toHaveText('1 game');
  await press(page, 'Play 20 games');
  await expect(page.locator('#hintline')).toHaveText('21 games');
  expect(lab.problems).toEqual([]);
});
