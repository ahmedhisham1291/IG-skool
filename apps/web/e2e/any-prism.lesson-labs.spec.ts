// The lesson lab Volume of any prism (L9-14.1a), walked by touch: the cut, the count, an order,
// four customers (one wrong cut on the way) and free play.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS } from '@ig-skool/shared';

import { openLab, smallTargets, touchDragTo } from './lab-helpers';

const SLUG = 'y8-14-1-0a-volume-of-any-prism';
const eq = (page: Page) => page.locator('#eq');
const fb = (page: Page) => page.locator('#feedback');
/** The value of a line of working such as "½ × (4 + 10) × 5" or "600 ÷ 40". */
function value(sum: string) {
  const flat = sum
    .replace('½', '0.5')
    .replace(/\(([\d.]+) \+ ([\d.]+)\)/, (_, a, b) => String(Number(a) + Number(b)));
  const [first = '', ...rest] = flat.split(/ (?=[×÷])/);
  return rest.reduce((v, step) => {
    const n = Number(step.slice(2));
    return step.startsWith('×') ? v * n : v / n;
  }, Number(first));
}
/** Every product and quotient on the screen is right for the numbers beside it. */
async function sums(page: Page) {
  const texts = await page.locator('#eq, #say, #feedback, #goal, #work > *').allTextContents();
  const line = /((?:½|\([^)]*\)|[\d.]+)(?: [×÷] (?:\([^)]*\)|[\d.]+))+) = ([\d.]*\d)/g;
  let n = 0;
  for (const [all, sum = '', shown] of texts.join('\n').matchAll(line)) {
    expect(Number(shown), all).toBeCloseTo(value(sum), 9);
    n += 1;
  }
  return n;
}
/** Every shape and label is inside the drawing, and no label covers another one or the handle. */
async function tidy(page: Page, name: string) {
  const found = await page.locator('#scene').evaluate((scene) => {
    const svg = scene as unknown as SVGSVGElement;
    const boxes = [...svg.querySelectorAll<SVGGraphicsElement>('polygon, path, rect, circle, text')]
      .filter((e) => e.getAttribute('fill') !== 'transparent')
      .map((e) => {
        const b = e.getBBox();
        const m = svg
          .getCTM()
          ?.inverse()
          .multiply(e.getCTM() ?? new DOMMatrix());
        const p = new DOMPoint(b.x, b.y).matrixTransform(m);
        const q = new DOMPoint(b.x + b.width, b.y + b.height).matrixTransform(m);
        const what = e.textContent || `${e.tagName} ${e.getAttribute('d') ?? ''}`.slice(0, 40);
        const label = e.tagName === 'text' || e.matches('circle.ring');
        return { what, label, x: p.x, y: p.y, u: q.x, v: q.y };
      });
    const outside = boxes
      .filter((b) => b.x < -0.5 || b.y < -0.5 || b.u > 360.5 || b.v > 300.5)
      .map((b) => b.what);
    const labels = boxes.filter((b) => b.label);
    const over = labels.flatMap((a, i) =>
      labels
        .slice(i + 1)
        .filter(
          (b) =>
            Math.min(a.u, b.u) - Math.max(a.x, b.x) > 2 &&
            Math.min(a.v, b.v) - Math.max(a.y, b.y) > 2,
        )
        .map((b) => `${a.what} | ${b.what}`),
    );
    return { outside, over };
  });
  expect(found, name).toEqual({ outside: [], over: [] });
}
const shot = async (page: Page, name: string) => {
  await tidy(page, name);
  await sums(page);
  const width = page.viewportSize()?.width ?? 0;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    width,
  );
  const dir = process.env.LAB_SHOTS;
  if (dir) await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
};

async function press(page: Page, name: string, times = 1) {
  for (let i = 0; i < times; i += 1) {
    const b = page.getByRole('button', { name, exact: true }).first();
    await b.scrollIntoViewIfNeeded();
    await b.tap();
    await tidy(page, `${name}, tap ${i + 1}`);
    await sums(page);
  }
}

test('any prism lab is bundled', () => {
  expect(LAB_SLUGS).toContain(SLUG);
});

test('any prism lab: slice, count, order, customers, free play', async ({ page }, info) => {
  test.slow(); // about forty taps
  const at = (name: string) => shot(page, `${info.project.name}-${name}`);
  const lab = await openLab(page, SLUG);
  expect(await smallTargets(page)).toEqual([]);
  await at('1-start');

  await touchDragTo(page, '[data-knife="slope"]', '#scene', { x: 0.5, y: 0.3 });
  await expect(fb(page)).toContainText('do not stay the same');
  await at('2-wrong-cut');
  await press(page, 'Try the other cut');
  await touchDragTo(page, '[data-knife="across"]', '#scene', { x: 0.5, y: 0.3 });
  await expect(eq(page)).toHaveText('Every slice is the same trapezium');
  await at('3-right-cut');
  await press(page, 'Next: count the slices');

  await press(page, 'Move on 1 cm', 3);
  await expect(eq(page)).toHaveText('35 × 3 = 105 cm³');
  await at('4-count');
  await touchDragTo(page, '[data-cut="knife"]', '#scene', { x: 0.99, y: 0.2 });
  await expect(eq(page)).toHaveText('35 × 12 = 420 cm³');
  await press(page, 'Next: cut an order');

  await press(page, 'Move on 1 cm', 13);
  await press(page, 'Cut here');
  await expect(fb(page)).toContainText('520 cm³, 80 cm³ too little');
  await at('5-order-short');
  await press(page, 'Move on 1 cm', 2);
  await press(page, 'Cut here');
  await expect(eq(page)).toHaveText('40 × 15 = 600 cm³');
  await at('6-order-done');
  await press(page, 'Next: practice');

  for (const [n, sum] of [
    [7, '18 × 7 = 126 cm³'],
    [9, '12 × 9 = 108 cm³'],
    [8, '28 × 8 = 224 cm³'],
  ] as const) {
    if (n === 9) await at('7-triangle');
    await press(page, 'Move on 1 cm', n);
    await press(page, 'Cut here');
    await expect(eq(page)).toHaveText(sum);
    // The volume, the area of the end and the length are all worked out on the screen.
    expect(await sums(page)).toBeGreaterThanOrEqual(3);
    await press(page, 'Next customer');
  }
  await press(page, 'Move on 1 cm', 3);
  await at('8-tray');
  await press(page, 'Test the tray');
  await expect(eq(page)).toHaveText('20 × 8 = 160 cm³');
  expect((await lab.messages()).at(-1)).toBe('{"type":"lab-progress","done":7,"total":7}');

  await press(page, 'Go to free play');
  for (const shape of ['Rectangle', 'Trapezium', 'Triangle']) await press(page, shape);
  await expect(page.locator('#goal')).toContainText('Omar orders');
  expect(await smallTargets(page)).toEqual([]);
  await at('9-free');
  expect(lab.problems).toEqual([]);
});
