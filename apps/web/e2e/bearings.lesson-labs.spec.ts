// The lesson lab Bearings on a scale drawing (L9-13.1a), walked by touch: the compass, the pencil
// line, a new north at the turn, the ratio scale, every challenge, and hiding the tank.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, passTimeUntil, smallTargets, touchDragTo } from './lab-helpers';

const SLUG = 'y8-13-1-0a-bearings-on-a-scale-drawing';
const SIZE = 360;
const CM = 14;
type Point = [number, number];
type Leg = [cm: number, bearing: number];

const end = ([x, y]: Point, [cm, b]: Leg): Point => [
  x + Math.sin((b * Math.PI) / 180) * cm * CM,
  y - Math.cos((b * Math.PI) / 180) * cm * CM,
];
const drag = (page: Page, piece: string, [x, y]: Point) =>
  touchDragTo(page, `[data-piece="${piece}"]`, '#map', { x: x / SIZE, y: y / SIZE });
const press = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first().tap();
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');

/** Follows a whole note: at each point the compass, then the pencil, then the walk. */
async function follow(page: Page, start: Point, legs: Leg[]) {
  let at = start;
  for (const leg of legs) {
    await drag(page, 'compass', at);
    at = end(at, leg);
    await drag(page, 'pencil', at);
    await press(page, 'Send Talia walking');
    await passTimeUntil(page, page.locator('#feedback.good'));
    await expect(fb(page)).toHaveClass(/good/, { timeout: 5000 });
  }
  await expect(eq(page)).toHaveText('Water found');
}

test('bearings lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('bearings lab: mistakes explained, every challenge solved, the tank hidden', async ({
  page,
}) => {
  test.slow();
  const lab = await openLab(page, SLUG);

  // Step 1: no compass, then both parts wrong (the length first), then the other way round.
  await press(page, 'Send Talia walking');
  await expect(fb(page)).toContainText('There is no north arrow yet');
  await drag(page, 'compass', [90, 250]);
  await drag(page, 'pencil', end([90, 250], [6, 300]));
  await expect(eq(page)).toHaveText('Bearing 300°, 6 cm');
  await press(page, 'Send Talia walking');
  await expect(fb(page)).toContainText('Length first: your line is 6 cm');
  await expect(fb(page)).toContainText('Then we check the bearing');
  expect(await smallTargets(page)).toEqual([]);
  await follow(page, [90, 250], [[9, 60]]);
  await press(page, 'Next step');

  // A step keeps its state while the lab is open.
  await expect(page.locator('#found')).toHaveText('1 of 7 tanks found');
  await page.locator('[data-tab="one"]').tap();
  await expect(eq(page)).toHaveText('Water found');
  await page.locator('[data-tab="north"]').tap();

  // Step 2: the second bearing was turned from the first line; the compass moves to the turn.
  const turn = end([50, 200], [12, 70]);
  await expect(eq(page)).toHaveText('Bearing 200°, 8 cm');
  await press(page, 'Send Talia walking');
  await expect(fb(page)).toContainText('This part starts at the turn');
  await drag(page, 'compass', turn);
  await press(page, 'Send Talia walking');
  await expect(fb(page)).toContainText('You turned 130° from the last line');
  await follow(page, turn, [[8, 130]]);
  await press(page, 'Next step');

  // Step 3: the ratio scale is read before the line is drawn.
  await press(page, '20 km');
  await expect(fb(page)).toContainText('divide by 100');
  await press(page, '2 km');
  await follow(page, [230, 130], [[7, 240]]);
  await press(page, 'Next step');

  await follow(page, [250, 250], [[8, 310]]);
  await press(page, 'Next challenge');
  await follow(
    page,
    [90, 90],
    [
      [6, 150],
      [9, 45],
    ],
  );
  await press(page, 'Next challenge');
  await press(page, '5 km');
  await follow(
    page,
    [180, 90],
    [
      [7, 200],
      [6, 95],
    ],
  );
  await press(page, 'Next challenge');
  await follow(
    page,
    [130, 230],
    [
      [8, 340],
      [6, 70],
      [10, 165],
    ],
  );
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');

  await expect(page.locator('#found')).toContainText('All 7 tanks found');
  await press(page, 'Now hide the tank yourself');
  await drag(page, 'tank', end([180, 190], [8, 215]));
  await expect(page.locator('#note')).toContainText('400 m on a bearing of 215°');
  await press(page, 'Hide the tank');
  await expect(page.locator('[data-piece="tank"]')).toBeHidden();
  await follow(page, [180, 190], [[8, 215]]);

  // Reset asks once.
  await press(page, 'Reset the lab');
  await expect(page.locator('#reset')).toHaveText('Clear all?');
  await page.locator('#reset').tap();
  await expect(page.locator('#found')).toHaveText('0 of 7 tanks found');
  await expect(eq(page)).toHaveText('Bearing 000°, 3 cm');
  expect(lab.problems).toEqual([]);
});
