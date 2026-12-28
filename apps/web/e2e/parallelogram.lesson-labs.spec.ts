// The lesson lab Area of a parallelogram (L8-15.2a), walked by touch: cut and slide, lean, the
// perpendicular height, the five orders with their mistakes, the star, and stopping Youssef.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import {
  openLab,
  passTimeUntil,
  smallTargets,
  touchDragTo as dragTo,
  touchTap,
} from './lab-helpers';

const SLUG = 'y8-15-2-0a-area-of-a-parallelogram';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');
const say = (page: Page) => page.locator('#say');
/** A point of a drawing 360 wide and h high, as fractions of it. */
const at = (x: number, y: number, h: number) => ({ x: x / 360, y: y / h });

/** What the drawing itself shows: a dashed outline round a spill only when there is too much. */
const spills = (page: Page) => page.locator('#scene polygon[stroke="#ffb3b3"]');

/** Waits until nothing in the drawing moves: a piece glides, and the paint rises, for a moment. */
async function still(page: Page) {
  let before = '';
  await expect
    .poll(
      async () => {
        await page.waitForTimeout(60);
        const now = await page.locator('#scene').innerHTML();
        const same = now === before;
        before = now;
        return same;
      },
      { intervals: [1] },
    )
    .toBe(true);
}
/** Every product on the screen is right for the numbers beside it, and none is called "about". */
async function sums(page: Page) {
  const text = (await page.locator('.layout').textContent()) ?? '';
  const line = /([\d.]+)(?: pots| tiles)? × ([\d.]+)(?: m²)?\s*= (about )?(\d+(?:\.\d+)?)/g;
  for (const [all, a, b, about, c] of text.matchAll(line)) {
    expect(about, all).toBeUndefined();
    expect(Number(c), all).toBeCloseTo(Number(a) * Number(b), 9);
  }
  const order = /(Half of )?([\d.]+) times ([\d.]+)\. Order (\d+(?:\.\d+)?)/.exec(text);
  if (order)
    expect(Number(order[4]), order[0]).toBeCloseTo(
      (Number(order[2]) * Number(order[3])) / (order[1] ? 2 : 1),
      9,
    );
}
async function touchDragTo(...args: Parameters<typeof dragTo>) {
  await still(args[0]);
  await dragTo(...args);
  await still(args[0]);
  await sums(args[0]);
}
async function press(page: Page, name: string, times = 1) {
  for (let i = 0; i < times; i += 1) {
    const b = page.getByRole('button', { name, exact: true }).first();
    await b.scrollIntoViewIfNeeded();
    await b.tap();
    // The paint rises for 0.7 seconds, and the answer comes after it.
    await page.waitForTimeout(/^(Pour|Order it)/.test(name) ? 900 : 100);
    await sums(page);
  }
}
async function tap(page: Page, selector: string, times = 1) {
  for (let i = 0; i < times; i += 1) {
    await still(page);
    await touchTap(page, selector);
    await still(page);
    await sums(page);
  }
}
async function order(page: Page, n: string) {
  for (const key of n) await press(page, key === '.' ? 'Decimal point' : key);
  await press(page, 'Pour the paint');
}
/** A look at everything that can be tapped, and a picture when SHOTS names a folder. */
async function look(page: Page, name: string) {
  // Every shape is inside its picture; only the base of 350 mm is meant to run out of it.
  const outside = await page.locator('#scene polygon').evaluateAll((all) =>
    all
      .map((p) => p.getAttribute('points') ?? '')
      .filter((points) =>
        points.split(' ').some((xy) => {
          const [x = 0, y = 0] = xy.split(',').map(Number);
          return x < 0 || x > 360 || y < 0;
        }),
      ),
  );
  if (!name.includes('sticker, mixed units')) expect(outside, name).toEqual([]);
  // No label covers another one.
  const pills = await page
    .locator('#scene rect[rx="13"]')
    .evaluateAll((all) =>
      all.map((r) => ['x', 'y', 'width', 'height'].map((k) => Number(r.getAttribute(k)))),
    );
  const over = pills.filter(([x = 0, y = 0, w = 0, h = 0], i) =>
    pills.slice(i + 1).some(([u = 0, v = 0, uw = 0, vh = 0]) => {
      const [across, down] = [
        Math.min(x + w, u + uw) - Math.max(x, u),
        Math.min(y + h, v + vh) - Math.max(y, v),
      ];
      return across > 2 && down > 2;
    }),
  );
  expect(over, `${name}: labels`).toEqual([]);
  expect(await smallTargets(page), name).toEqual([]);
  const width = page.viewportSize()?.width ?? 0;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    width,
  );
  // The bubble keeps its height, so the drawing never jumps under a finger.
  if (width < 800) expect((await page.locator('.bubble').boundingBox())?.height).toBe(62);
  if (process.env.SHOTS)
    await page.screenshot({ path: `${process.env.SHOTS}/${width} ${name}.png`, fullPage: true });
}

test('parallelogram lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('parallelogram lab: cut, lean, height, orders and the star', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  await look(page, '01 cut, start');

  // A cut below the top corner leaves two sloping ends; from the corner it makes a rectangle.
  await press(page, 'Move the cutting line right');
  await press(page, 'Cut here');
  await tap(page, '[data-part]');
  await expect(fb(page)).toContainText('Cut straight down from the top corner, 4 m along.');
  await look(page, '02 cut, too low');
  await press(page, 'Put it back');
  await touchDragTo(page, '[data-cutter]', '#scene', at(26 + 4 * 22, 126, 206));
  await press(page, 'Cut here');
  await touchDragTo(page, '[data-part]', '#scene', { dx: 0.1 });
  await expect(fb(page)).toHaveText('Bring it all the way to the right end.');
  await look(page, '03 cut, the triangle is off');
  await touchDragTo(page, '[data-part]', '#scene', { dx: 0.6 });
  await expect(eq(page)).toHaveText('A rectangle: 3 rows of 10');
  await touchDragTo(page, '[data-pot]', '#scene', at(180, 70, 206));
  await tap(page, '[data-pot]', 2);
  await expect(eq(page)).toHaveText('3 × 5 = 15 m² painted');
  await look(page, '04 cut, pouring');
  await tap(page, '[data-pot]', 3);
  await expect(say(page)).toContainText('Only 6 pots? I ordered 10.');
  await look(page, '05 cut, the rectangle is full');
  await tap(page, '[data-part]');
  await expect(eq(page)).toHaveText('10 × 3 = 30 m²');
  await expect(page.locator('#count')).toHaveText('1 of 8 tiles earned');
  await look(page, '06 cut, done');
  await press(page, 'Next: push the shape over');

  await look(page, '07 lean, guess');
  await press(page, 'More paint');
  await touchDragTo(page, '[data-top]', '#scene', at(66 + 10 * 17.4, 42, 158));
  await press(page, 'Push left', 3);
  await expect(eq(page)).toHaveText('Paint: 30 m²');
  await look(page, '08 lean, what stayed the same');
  await tap(page, '[data-len="slope"]');
  await expect(fb(page)).toContainText('the sloping side cannot decide the area');
  await tap(page, '[data-len="base"]');
  await tap(page, '[data-len="height"]');
  await expect(fb(page)).toContainText('same 10 m by 3 m rectangle');
  await look(page, '09 lean, done');
  await press(page, 'Next: find the right height');

  await expect(eq(page)).toHaveText('9 × 5 = 45 m²');
  await look(page, '10 height, the spill');
  await press(page, 'Order this much paint');
  await expect(fb(page)).toContainText('it measures the sloping side');
  await press(page, 'Tilt the stick left');
  await expect(eq(page)).toHaveText('9 × 4.5 = 40.5 m²');
  await expect(page.locator('#hintline')).toHaveText('Too much: 4.5 m² spills over the top edge.');
  await press(page, 'Order this much paint');
  await expect(fb(page)).toContainText('still tilted, so it is too long');
  await look(page, '11 height, still tilted');
  for (const right of ['36.9', '36', '36.9', '40.5']) {
    await press(page, 'Tilt the stick left');
    await expect(eq(page)).toContainText(`= ${right} m²`);
    await look(page, `11 height, ${right}`);
  }
  await touchDragTo(page, '[data-stick]', '#scene', at(36 + 5 * 24, 42, 178));
  await expect(eq(page)).toHaveText('9 × 4 = 36 m²');
  await press(page, 'Order this much paint');
  await expect(fb(page)).toContainText('We say it is perpendicular.');
  await look(page, '12 height, done');
  await press(page, 'Next: take the orders');

  await look(page, '13 banner, start');
  await order(page, '55');
  await expect(fb(page)).toContainText('11 m² too much: the paint runs 1 m over');
  await expect(spills(page)).toHaveCount(1);
  await look(page, '14 banner, the sloping side spills');
  await order(page, '22');
  await expect(fb(page)).toContainText('The half is for a triangle.');
  await expect(spills(page)).toHaveCount(0);
  await look(page, '15 banner, half is bare');
  await press(page, 'Hint');
  await look(page, '16 banner, hint');
  await order(page, '44');
  await expect(eq(page)).toHaveText('11 × 4 = 44 m²');
  await expect(spills(page)).toHaveCount(0);
  await look(page, '17 banner, done');
  await press(page, 'Next order: badge');
  for (const key of ['2', '2', '0']) await press(page, key);
  await expect(page.getByRole('button', { name: 'Pour the paint' })).toBeDisabled();
  await press(page, 'cm');
  await press(page, 'Pour the paint');
  await expect(fb(page)).toContainText('cm measures a length, along a line.');
  await press(page, 'cm²');
  await press(page, 'Pour the paint');
  await expect(fb(page)).toContainText('enough for a badge 55 cm high');
  await look(page, '18 badge, mixed units');
  await order(page, '22');
  await expect(page.locator('#work')).toContainText('55 mm = 5.5 cm');
  await expect(spills(page)).toHaveCount(0);
  await look(page, '19 badge, done');
  await press(page, 'Next order: track');
  await touchDragTo(page, '[data-end]', '#scene', at(14 + 12 * 15.6, 176, 200));
  await press(page, 'Pour all 68 m²');
  await expect(fb(page)).toContainText('covers a shape about 5.7 m high');
  await look(page, '22 track, too short');
  await press(page, 'Make the base 1 m longer', 6);
  await press(page, 'Pour all 68 m²');
  await expect(fb(page)).toContainText('so make the base shorter');
  await press(page, 'Make the base 1 m shorter');
  await press(page, 'Pour all 68 m²');
  await expect(eq(page)).toHaveText('68 ÷ 4 = 17 m');
  await expect(spills(page)).toHaveCount(0);
  await look(page, '23 track, done');
  await press(page, 'Next order: sticker');
  await look(page, '23a sticker, start');
  const base = async (n: string) => {
    for (const key of n) await press(page, key);
    await press(page, 'Pour all 700 mm²');
  };
  await base('350');
  await expect(fb(page)).toContainText('You divided mm² by cm.');
  await expect(spills(page)).toHaveCount(0);
  await look(page, '23b sticker, mixed units');
  await base('28');
  await expect(fb(page)).toContainText('covers a shape 25 mm high');
  await expect(spills(page)).toHaveCount(1);
  await base('35');
  await expect(eq(page)).toHaveText('700 ÷ 20 = 35 mm');
  await expect(spills(page)).toHaveCount(0);
  await look(page, '23c sticker, done');
  await press(page, 'Next order: double');
  await touchDragTo(page, '[data-tile]', '#scene', at(120, 70, 240));
  await tap(page, '[data-tile]');
  await expect(say(page)).toContainText('The top half is bare.');
  await look(page, '24 double, two tiles');
  await tap(page, '[data-tile]', 2);
  await expect(eq(page)).toHaveText('4 tiles = 40 m²');
  await look(page, '25 double, done');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":8,"total":8}');
  expect(await lab.messages()).toHaveLength(8);
  await press(page, 'See the picture');
  await expect(eq(page)).toHaveText('Eight parallelograms, one star');
  await look(page, '26 the star');
  await press(page, 'Go to free play');
  await expect(eq(page)).toHaveText('Good orders in a row: 0');
  expect(lab.problems).toEqual([]);
});

test('parallelogram lab: a piece can be taken again while it glides back', async ({ page }) => {
  const lab = await openLab(page, SLUG);
  await press(page, 'Move the cutting line right', 3);
  await press(page, 'Cut here');
  await still(page);
  const box = await page.locator('[data-part]').boundingBox();
  if (!box) throw new Error('no piece');
  const finger = await page.context().newCDPSession(page);
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const drag = async (from: number, to: number) => {
    const at = (dx: number) => [{ x: x + dx, y, id: 1 }];
    await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(from) });
    for (let i = 1; i <= 8; i += 1)
      await finger.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: at(from + ((to - from) * i) / 8),
      });
    await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await drag(0, 24);
  await drag(12, 0.6 * (page.viewportSize()?.width ?? 0));
  await expect(eq(page)).toHaveText('A rectangle: 3 rows of 10');
  expect(lab.problems).toEqual([]);
});

test('parallelogram lab: free play catches every one of Youssef’s ways', async ({ page }) => {
  test.setTimeout(120_000);
  const lab = await openLab(page, SLUG);
  await page.getByRole('tab', { name: /Free play/ }).tap();
  const seen = new Set<string>();
  let row = 0;
  // Two full bags of five orders: every way comes up in each.
  for (let i = 0; i < 10; i += 1) {
    const line = (await say(page).textContent()) ?? '';
    const way = line.includes('Half') ? 'half' : line.includes('plus') ? 'add' : 'times';
    const [a = 0, b = 0, told = 0] = (line.match(/[\d.]+/g) ?? []).map(Number);
    const labels = await page.locator('#scene text').allTextContents();
    const [base = 0, height = 0] = labels.map((t) => Number(t.replace(/[^\d.]/g, '')));
    expect(a).toBe(base);
    const right = base * height;
    const kind = way !== 'times' ? way : b === height ? 'right' : 'slope';
    if (!seen.has(kind)) await look(page, `27 free play, ${kind}`);
    seen.add(kind);
    if (told === right) await press(page, 'Order it');
    else {
      await press(page, 'Stop him');
      await order(page, String(right));
    }
    row += 1;
    await passTimeUntil(page, fb(page).filter({ hasText: `In a row: ${row}.` }));
    await expect(fb(page)).toContainText(`In a row: ${row}.`);
    await expect(spills(page)).toHaveCount(0);
    await press(page, 'New shape');
  }
  expect([...seen].sort()).toEqual(['add', 'half', 'right', 'slope']);

  // Estimates: round both lengths, judge his order, and give the estimate when he is stopped.
  await press(page, 'Estimates');
  const rough = new Set<string>();
  for (let i = 0; i < 5; i += 1) {
    const line = (await say(page).textContent()) ?? '';
    const told = Number((line.match(/[\d.]+/g) ?? []).at(-2));
    const labels = await page.locator('#scene text').allTextContents();
    const [b = 0, h = 0] = labels.map((t) => Math.round(Number(t.replace(/[^\d.]/g, ''))));
    const near = Math.abs(told - b * h) / (b * h) < 0.16;
    if (!rough.has(String(near))) await look(page, `29 estimates, ${near ? 'right' : 'wrong'}`);
    rough.add(String(near));
    if (near) await press(page, 'Order it');
    else {
      await press(page, 'Stop him');
      if (i > 2) await look(page, '30 estimates, type it');
      for (const key of String(b * h)) await press(page, key);
      await press(page, 'Check my estimate');
    }
    await passTimeUntil(page, fb(page).filter({ hasText: `In a row: ${i + 1}.` }));
    await expect(fb(page)).toContainText(`In a row: ${i + 1}.`);
    await expect(spills(page)).toHaveCount(0);
    if (i === 4) await look(page, '31 estimates, done');
    await press(page, 'New shape');
  }
  expect(rough.size).toBe(2);
  await press(page, 'Exact orders');

  // Trusting him blindly ends in a spill or a bare part, and the row starts again.
  for (let i = 0; i < 5; i += 1) {
    await press(page, 'Order it');
    await expect(fb(page)).not.toHaveText('');
    if (!(await fb(page).textContent())?.startsWith('The paint stops')) break;
    await press(page, 'New shape');
  }
  await expect(say(page)).toContainText('You trusted me?');
  await look(page, '28 free play, trusted him');

  // The kid's own shape, and nothing is lost on the way to another step and back.
  await page.getByRole('tab', { name: /Step 1/ }).tap();
  await page.getByRole('tab', { name: /Free play/ }).tap();
  await expect(say(page)).toContainText('You trusted me?');
  // Reset asks once.
  await press(page, 'Reset the lab');
  await page.locator('h1').tap();
  await expect(page.locator('#reset')).toHaveText('Reset');
  await press(page, 'Reset the lab');
  await page.locator('#reset').tap();
  await expect(page.getByRole('tab', { name: /Step 1/ })).toHaveAttribute('aria-selected', 'true');
  expect(lab.problems).toEqual([]);
});
