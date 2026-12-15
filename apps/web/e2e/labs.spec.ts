// The lesson labs at phone and tablet size (W47): each page runs under the lab policy with the
// bundled fonts, loads nothing from the network, logs no error, keeps tap targets at 44 points,
// fits the screen at twice the text size, and its main paths give the right answers.
import { expect, test, type Page } from '@playwright/test';
import { LAB_SLUGS, withLabFonts } from '@ig-skool/shared';

import { LAB_FONT_CSS, LAB_PAGES } from '../src/features/labs/model/pages.generated';
import { LAB_CSP } from '../src/lib/security-headers';

const URL = 'https://lab.test/';

interface Lab {
  problems: string[];
  messages: () => Promise<string[]>;
}

async function openLab(page: Page, slug: string): Promise<Lab> {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  await page.route('**/*', async (route) => {
    if (route.request().url() !== URL) {
      problems.push(`request: ${route.request().url()}`);
      return route.abort();
    }
    return route.fulfill({
      contentType: 'text/html; charset=utf-8',
      headers: { 'Content-Security-Policy': LAB_CSP },
      body: withLabFonts(LAB_PAGES[slug] ?? '', LAB_FONT_CSS),
    });
  });
  // The phone app's bridge: the lab reports its progress through it.
  await page.addInitScript(() => {
    const sent: string[] = [];
    Object.assign(window, {
      __sent: sent,
      ReactNativeWebView: { postMessage: (m: string) => sent.push(m) },
    });
  });
  await page.goto(URL);
  return {
    problems,
    messages: () => page.evaluate(() => (window as unknown as { __sent: string[] }).__sent),
  };
}

/** Visible controls smaller than 44 by 44 CSS pixels. */
function smallTargets(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('button, input, select, [role="button"], [tabindex="0"]')]
      .map((e) => ({ e, r: e.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && (r.width < 43.5 || r.height < 43.5))
      .map(({ e }) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 40)),
  );
}

/** Drags a slider with one finger, from one fraction of its width to another. */
async function touchDrag(page: Page, selector: string, from: number, to: number) {
  const target = page.locator(selector);
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error(`no ${selector}`);
  const cdp = await page.context().newCDPSession(page);
  const at = (f: number) => [{ x: box.x + box.width * f, y: box.y + box.height / 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(from) });
  for (let i = 1; i <= 10; i += 1) {
    const f = from + ((to - from) * i) / 10;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(f) });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test('every bundled lab is tested here', () => {
  expect([...LAB_SLUGS].sort()).toEqual(Object.keys(LAB_PAGES).sort());
  expect(LAB_SLUGS).toHaveLength(31);
});

for (const slug of LAB_SLUGS) {
  test(`${slug}: opens offline, in Jost and Inter, with targets of 44 points`, async ({ page }) => {
    const lab = await openLab(page, slug);
    await expect(page.locator('h1')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const loaded = await page.evaluate(() =>
      [...document.fonts]
        .filter((f) => f.status === 'loaded')
        .map((f) => f.family.replace(/["']/g, '')),
    );
    expect(loaded).toEqual(expect.arrayContaining(['Jost', 'Inter']));
    expect(await smallTargets(page)).toEqual([]);
    const width = page.viewportSize()?.width ?? 0;
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    // Twice the text size (the phone keeps the system text size): still no sideways scrolling.
    await page.addStyleTag({
      content: 'html{-webkit-text-size-adjust:200%;text-size-adjust:200%}',
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    expect(lab.problems).toEqual([]);
  });
}

test('factors lab: trees, Venn diagram and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-1-1-factors-multiples-primes');
  for (const bad of ['12.7', '3', '1000', '']) {
    await page.fill('#ownNumber', bad);
    await page.click('#ownGo');
    await expect(page.locator('#pairsLabel')).toHaveText('Choose a whole number from 4 to 999.');
  }
  await page.fill('#ownNumber', '512');
  await page.click('#ownGo');
  while ((await page.locator('#pairs button').count()) > 0)
    await page.locator('#pairs button').first().click();
  await expect(page.locator('#deck .big')).toHaveText('512 = 29');
  expect(await smallTargets(page)).toEqual([]);

  await page.getByRole('tab', { name: '3 HCF and LCM' }).click();
  await page.locator('#stepA input').fill('90');
  await page.locator('#stepA input').dispatchEvent('change');
  await page.locator('#stepB input').fill('150');
  await page.locator('#stepB input').dispatchEvent('change');
  await expect(page.locator('#deck .big').nth(0)).toHaveText('2 × 3 × 5 = 30');
  await expect(page.locator('#deck .big').nth(1)).toHaveText('2 × 3² × 5² = 450');

  await page.getByRole('tab', { name: '4 Practice' }).click();
  await page.getByRole('button', { name: 'Challenge 3' }).click();
  await page.locator('#stepB input').fill('60');
  await page.locator('#stepB input').dispatchEvent('change');
  await expect(page.locator('#metrics')).toContainText('HCF?');
  await page.locator('.options').getByRole('button', { name: '6', exact: true }).click();
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('#deck .feedback')).toHaveText(/Try again/);
  await page.locator('.options').getByRole('button', { name: '12', exact: true }).click();
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.locator('#deck .feedback')).toHaveText(/^Yes/);
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('integers lab: jumps, pattern, factors and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-1-2-multiplying-dividing-integers');
  const click = (label: string, times = 1) =>
    (async () => {
      for (let i = 0; i < times; i += 1) await page.getByRole('button', { name: label }).click();
    })();
  await click('Decrease Multiplier (number of jumps)', 6);
  await click('Increase Jump size', 8);
  await expect(page.locator('.equation')).toHaveText('(−3) × 4 = −12');
  await expect(page.locator('.explain')).toContainText('You land on −12.');

  await page.getByRole('tab', { name: /Patterns/ }).click();
  const answers = page.locator('.ans-input');
  await answers.nth(0).fill('3');
  await expect(answers.nth(0)).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('.mark').nth(0)).toHaveText('✗');
  for (const [i, v] of [
    ['0', '−3'],
    ['1', '-6'],
    ['2', '−9'],
  ] as const)
    await answers.nth(Number(i)).fill(v);
  await expect(page.locator('#panel p.explain').first()).toContainText(
    'a negative times a positive is negative',
  );

  await page.getByRole('tab', { name: /Factors/ }).click();
  await click('Add factor −2', 5);
  await expect(page.getByRole('button', { name: 'Add factor 1' })).toBeDisabled();
  await expect(page.locator('#panel .equation')).toHaveText(/= −192$/);

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Challenge 3');
  for (const [answer, reply] of [
    ['8', 'Check the sign.'],
    ['x', 'Type a whole number, for example −5.'],
    ['−8', 'Correct. 48 ÷ (−6) = −8. Check: (−8) × (−6) = 48.'],
  ] as const) {
    await page.locator('.card .ans-input').fill(answer);
    await click('Check');
    await expect(page.locator('.feedback')).toHaveText(reply);
  }
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('roots lab: squares, roots, sliders by touch and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-1-3-square-cube-roots');
  await page.getByRole('button', { name: 'Decrease side' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Decrease side' })).toBeFocused();

  await page.getByRole('tab', { name: '2. Two roots' }).click();
  await page.getByRole('button', { name: 'Increase target' }).click();
  for (let i = 0; i < 20; i += 1)
    await page.getByRole('button', { name: 'Move point right' }).click();
  for (let i = 0; i < 20; i += 1)
    await page.getByRole('button', { name: 'Move point left' }).click();
  await expect(page.locator('#controls .explain')).toContainText('the square roots of');

  await page.getByRole('tab', { name: '3. Cubes' }).click();
  await touchDrag(page, '#controls input[type=range]', 0.7, 0.02);
  await expect(page.locator('#controls .metrics')).toContainText('n³−125');

  await page.getByRole('tab', { name: '4. Estimate' }).click();
  await touchDrag(page, '#controls input[type=range]', 0.01, 0.31);
  await expect(page.locator('#controls .explain')).toContainText(
    'This is the closest guess to one decimal place.',
  );
  await expect(page.locator('#controls .metrics')).toContainText('guess6.3');

  for (let i = 0; i < 5; i += 1) await page.click('#next');
  await page.fill('#f0', '10');
  await page.fill('#f1', '70');
  await page.click('#check');
  await expect(page.locator('#pfb')).toHaveText('Yes: √100 = 10, and 6 + 64 = 70.');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('indices lab: powers, laws, zero index and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-1-4-indices');
  await page.getByRole('button', { name: 'Base minus 2' }).click();
  await expect(page.locator('#stage .result')).toHaveText('= −32');
  await touchDrag(page, '#powM', 0.57, 0.98);
  await expect(page.locator('#powM-out')).toHaveText('8');
  await expect(page.locator('#stage .result')).toHaveText('= 256');

  await page.getByRole('tab', { name: /Multiply/ }).click();
  await page.click('#join');
  await expect(page.locator('#stage .label')).toHaveText('3 + 2 = 5 factors of a');

  await page.getByRole('tab', { name: /Zero/ }).click();
  for (let i = 0; i < 4; i += 1) await page.click('#zdiv');
  await expect(page.locator('#zdiv')).toBeDisabled();
  await expect(page.locator('#metrics')).toContainText('Zero index1');

  await page.getByRole('tab', { name: /Practice/ }).click();
  for (let i = 0; i < 11; i += 1)
    await page.getByRole('button', { name: 'Increase Index' }).click();
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'That multiplies the indices. When you multiply powers, add the indices.',
  );
  for (let i = 0; i < 5; i += 1) await page.getByRole('button', { name: 'Decrease Index' }).click();
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText('Correct: 4 + 3 = 7.');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('circle area lab: measure, slices, parts and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-8-3-area-of-a-circle');
  for (let i = 0; i < 10; i += 1) await page.getByRole('button', { name: 'Radius larger' }).click();
  await expect(page.locator('#radius-out')).toHaveText('5.0 cm');
  await expect(page.locator('#metrics')).toContainText('78.54 cm²');
  await expect(page.locator('#metrics')).toContainText('31.42 cm');

  await page.getByRole('tab', { name: /Slices/ }).click();
  await touchDrag(page, '#slices', 0.2, 0.99);
  await expect(page.locator('#slices-out')).toHaveText('32');
  await page.click('#rearrange');
  await expect(page.locator('#stage')).toContainText('width ≈ πr = 15.71 cm');
  await expect(page.locator('#rearrange')).toHaveText('Put the circle back');

  await page.getByRole('tab', { name: /Parts/ }).click();
  await expect(page.locator('#metrics')).toContainText('Perimeter25.71 cm');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.click('#next');
  await page.fill('#answer', '18.8');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'That is the circumference, 2πr. The area is πr².',
  );
  await page.fill('#answer', '28.3');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'Correct: π × 3² = 9π = 28.27…, which is 28.3 cm².',
  );
  await expect(page.locator('#done-count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('3D shapes lab: solids, nets, views, symmetry and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-8-4-3d-shapes');
  await page.getByRole('button', { name: 'Prism', exact: true }).click();
  for (let i = 0; i < 3; i += 1) await page.getByRole('button', { name: 'More sides' }).click();
  await expect(page.locator('#metrics')).toContainText('Faces, F8');
  await expect(page.locator('#metrics')).toContainText('Edges, E18');
  await expect(page.locator('#metrics')).toContainText('8 + 12 − 18 = 2');
  const turned = await page.locator('#turn').textContent();
  await touchDrag(page, '#view', 0.3, 0.8);
  await expect(page.locator('#turn')).not.toHaveText(turned ?? '');

  await page.getByRole('tab', { name: /Nets/ }).click();
  await page.click('#fold');
  await expect(page.locator('#fold-out')).toHaveText('100% folded');

  await page.getByRole('tab', { name: /Views/ }).click();
  await page.getByRole('button', { name: 'Pyramid', exact: true }).click();
  await page.click('#look-plan');
  await expect(page.locator('#stage-side')).toHaveText('Plan view');
  await expect(page.locator('#metrics')).toContainText('a hexagon with lines to the apex');

  await page.getByRole('tab', { name: /Symmetry/ }).click();
  await page.getByRole('button', { name: 'Cube', exact: true }).click();
  await expect(page.locator('#metrics')).toContainText('Planes of symmetry9');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.getByRole('button', { name: 'Challenge 1' }).click();
  await page.getByRole('button', { name: 'Prism', exact: true }).click();
  await page.getByRole('button', { name: 'Fewer sides' }).click();
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'This prism has 15 edges. You need 18, and a prism has 3n edges.',
  );
  await page.getByRole('button', { name: 'More sides' }).click();
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'Correct: a hexagonal prism has 3 × 6 = 18 edges.',
  );
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('polygons lab: drag corners, names, regular polygons and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-8-1-quadrilaterals-and-polygons');
  const click = async (label: string, times = 1) => {
    for (let i = 0; i < times; i += 1) await page.getByRole('button', { name: label }).click();
  };
  await click('Start from a square');
  await expect(page.locator('#shapeName')).toHaveText('Square');
  await expect(page.locator('#metrics')).toContainText('4 lines');
  await click('Corner C');
  await click('Move the corner right', 2);
  await click('Move the corner up', 2);
  await expect(page.locator('#shapeName')).toHaveText('Kite');
  await expect(page.locator('#nameNote')).toHaveText('Now it is a kite.');
  await expect(page.locator('#metrics')).toContainText('A + B + C + D = 360°');

  // A finger drag of corner D, two squares to the right: the kite becomes a quadrilateral.
  const hit = page.locator('#handles [data-i="3"] .hit');
  await hit.scrollIntoViewIfNeeded();
  const box = await hit.boundingBox();
  const stage = await page.locator('#stage').boundingBox();
  if (!box || !stage) throw new Error('no stage');
  const unit = stage.width / 12;
  const cdp = await page.context().newCDPSession(page);
  const at = (dx: number) => [{ x: box.x + box.width / 2 + dx, y: box.y + box.height / 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
  for (let i = 1; i <= 10; i += 1)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: at((2 * unit * i) / 10),
    });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.locator('#cornerAt')).toHaveText('D (5, 6)');
  await expect(page.locator('#shapeName')).toHaveText('Quadrilateral');

  await page.getByRole('tab', { name: /Diagonals/ }).click();
  await click('Start from a rhombus');
  await expect(page.locator('#metrics')).toContainText('bisect each other');
  await expect(page.locator('#metrics')).toContainText('at right angles');

  await page.getByRole('tab', { name: /Regular polygons/ }).click();
  await touchDrag(page, '#sides', 0.3, 0.98);
  await expect(page.locator('#shapeName')).toHaveText('Regular decagon');
  await expect(page.locator('#metrics')).toContainText('Lines of symmetry10');
  await click('Pull one corner out');
  await expect(page.locator('#metrics')).toContainText('Lines of symmetry1');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Challenge 2');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(/^Not yet: this is a square\./);
  await click('Move the corner right', 2);
  await click('Move the corner up', 2);
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(/^Yes: now it is a kite\./);
  await expect(page.locator('#doneCount')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('circumference lab: parts, roll, formula, shapes and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-8-2-circumference-of-a-circle');
  await page.locator('#part-chips').getByRole('button', { name: 'Diameter' }).click();
  await expect(page.locator('#partInfo')).toContainText('through the centre');
  for (let i = 0; i < 5; i += 1)
    await page.getByRole('button', { name: 'Increase radius' }).click();
  await expect(page.locator('#m-d .v')).toHaveText('5.0 cm');
  await expect(page.locator('#m-c .v')).toHaveText('15.7 cm');

  await page.getByRole('tab', { name: /Roll/ }).click();
  await page.click('#roll');
  await expect(page.locator('#rollNote')).toContainText('3 diameters and a bit more', {
    timeout: 10_000,
  });

  await page.getByRole('tab', { name: /Formula/ }).click();
  await touchDrag(page, '#radius', 0.3, 0.99);
  await expect(page.locator('#radius-out')).toHaveText('3.0 cm');
  await expect(page.locator('#m-c .v')).toHaveText('18.8 cm');
  await expect(page.locator('#formulaWork')).toContainText('6π cm exactly');

  await page.getByRole('tab', { name: /Shapes/ }).click();
  await page.getByRole('button', { name: 'Quarter circle', exact: true }).click();
  await expect(page.locator('#m-x .v')).toHaveText('10.7 cm');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.getByRole('button', { name: 'Challenge 4' }).click();
  for (const [answer, reply] of [
    ['9.4', 'That is π × 3. The formula C = πd needs the diameter, 6 cm.'],
    ['x', 'Type a number, for example 12.5.'],
    ['18.8 cm', 'Correct: C = π × 6 = 6π = 18.849…, so 18.8 cm.'],
  ] as const) {
    await page.fill('#answerInput', answer);
    await page.click('#check');
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#done-count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('constructions lab: bisectors, triangles, perpendiculars and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-5-6-constructions');
  for (let i = 0; i < 3; i += 1) await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('#metrics')).toContainText('AM = MB4 cm');
  await page.getByRole('button', { name: /^Point B/ }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#metrics')).toContainText('AB7.5 cm');
  await touchDrag(page, '#controls input[type=range]', 0.5, 0.05);
  await expect(page.locator('#stagemsg')).toContainText('The arcs do not meet.');

  await page.getByRole('tab', { name: /Triangles/ }).click();
  await page.locator('#s-tri-a').fill('2');
  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(page.locator('#stagemsg')).toHaveText(
    'The arcs do not meet: 2 + 5 = 7, which is not more than 7. No triangle has these sides.',
  );

  await page.getByRole('tab', { name: /Perpendiculars/ }).click();
  await page.getByRole('button', { name: 'At a point' }).click();
  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(page.locator('#metrics')).toContainText('Angle at P90°');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.getByRole('button', { name: 'Challenge 2', exact: true }).click();
  for (const [answer, reply] of [
    ['9', 'That is the whole. Halve it.'],
    ['4.5', 'Correct: M is the midpoint, so AM = 9 ÷ 2 = 4.5 cm.'],
  ] as const) {
    await page.fill('#ans', answer);
    await page.getByRole('button', { name: 'Check' }).click();
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#counter')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('expressions lab: rectangle, brackets, L-shape, powers and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-2-1-constructing-expressions');
  const click = async (label: string, times = 1) => {
    for (let i = 0; i < times; i += 1) await page.getByRole('button', { name: label }).click();
  };
  await click('Decrease x', 2);
  await click('Increase y');
  await expect(page.locator('#metrics')).toContainText('Perimeter162x + 2y = 2 × 4 + 2 × 4');
  await expect(page.locator('#metrics')).toContainText('Area16xy = 4 × 4');

  await page.getByRole('tab', { name: /Brackets/ }).click();
  await click('Increase x');
  await expect(page.locator('#metrics')).toContainText('Area243(x + 3) = 3 × 8');
  await expect(page.locator('#metrics')).toContainText('Without brackets183x + 3');

  await page.getByRole('tab', { name: /L-shape/ }).click();
  const stage = page.locator('#stage');
  const box = await stage.boundingBox();
  if (!box) throw new Error('no stage');
  // Grid point (12, 4) is the corner of the L-shape when x = 4.
  await page.mouse.click(
    box.x + (box.width * (30 + 12 * 20)) / 400,
    box.y + (box.height * (270 - 4 * 20)) / 300,
  );
  await expect(page.locator('#metrics')).toContainText('Perimeter40');
  await expect(page.locator('#metrics')).toContainText('Area64');

  await page.getByRole('tab', { name: /Powers/ }).click();
  await click('Decrease x');
  await expect(page.locator('#metrics')).toContainText('x²4x × x = 2 × 2');
  await expect(page.locator('#metrics')).toContainText('2x4x + x = 2 + 2');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Challenge 3');
  await click('Increase x');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Not yet: 10x = 30 when x = 3.');
  await click('Increase x');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Correct: 10 × 4 = 40.');
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(await smallTargets(page)).toEqual([]);
  expect(lab.problems).toEqual([]);
});

test('equations lab: balance moves, both sides, fractions, rectangle and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-2-10-constructing-and-solving-equations');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await click('Subtract 3 from both sides');
  await expect(page.locator('#feedback')).toHaveText('The 3 multiplies x. Undo the + 5 first.');
  await click('Subtract 5 from both sides');
  await click('Divide both sides by 3');
  await expect(page.locator('#eq')).toHaveText('x = 5');
  await touchDrag(page, '#plot', 0.1, 0.445);
  await expect(page.locator('#xval')).toHaveText('x = 5');
  await expect(page.locator('#metrics')).toContainText('Difference0');

  await page.getByRole('tab', { name: /Both sides/ }).click();
  for (const move of [
    'Expand the bracket',
    'Subtract 2x from both sides',
    'Add 8 to both sides',
    'Divide both sides by 2',
  ])
    await click(move);
  await expect(page.locator('#eq')).toHaveText('x = 7');

  await page.getByRole('tab', { name: /Fractions/ }).click();
  await page.click('#fracB');
  await click('Multiply both sides by x');
  await expect(page.locator('#eq')).toHaveText('24 = 6x');

  await page.getByRole('tab', { name: /Build/ }).click();
  await click('52 cm');
  await touchDrag(page, '#plot', 0.1, 0.59);
  await expect(page.locator('#metrics')).toContainText('Perimeter52 cm');
  expect(await smallTargets(page)).toEqual([]);

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(
    'Not yet. With x = 0 the left side is −7 and the right side is 13. Solve it, then set x to your answer.',
  );
  for (let i = 0; i < 5; i += 1) await click('Increase x');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(
    'Yes: x = 5. Check: 4 × 5 − 7 = 13 and the right side is 13.',
  );
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('inequalities part 1 lab: signs, integers, intervals and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-2-12-inequalities');
  const click = async (label: string, times = 1) => {
    for (let i = 0; i < times; i += 1) await page.getByRole('button', { name: label }).click();
  };
  await expect(page.locator('#stageTitle')).toHaveText('x > 1');
  await click('Move boundary left', 3);
  await click('Closed circle');
  await expect(page.locator('#stageTitle')).toHaveText('x ≥ −2');
  await expect(page.getByRole('button', { name: 'Closed circle' })).toBeFocused();
  await expect(page.locator('#deck .metric.good')).toContainText('3 ≥ −2 is true');
  // Drag the boundary with one finger from −2 (0.39 of the line) to 7 (0.9).
  await touchDrag(page, '#stage', 0.39, 0.9);
  await expect(page.locator('#stageTitle')).toHaveText('x ≥ 7');
  await expect(page.locator('#deck')).toContainText('3 ≥ 7 is false');

  await page.getByRole('tab', { name: '2 Integers' }).click();
  await expect(page.locator('#deck')).toContainText('−1, 0, 1, 2, 3');
  await expect(page.locator('#deck')).toContainText('neither open nor closed');
  await click('Closed circle at lower end');
  await expect(page.locator('#stageTitle')).toHaveText('−2 ≤ x ≤ 3');
  await expect(page.locator('#deck')).toContainText('closed interval: both ends included');
  await expect(page.locator('#deck .metric').nth(2)).toContainText('6');

  await page.getByRole('tab', { name: '3 Practice' }).click();
  await click('Challenge 5');
  await click('Move lower end left', 2);
  await click('Move upper end right', 1);
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(
    'Not yet. You showed −3 < x < 2. Check which ends are included.',
  );
  await click('Closed circle at upper end');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Correct: −3 < x ≤ 2.');
  await expect(page.locator('#deck .count')).toHaveText('1 of 6 done');
  expect(await smallTargets(page)).toEqual([]);
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('inequalities part 2 lab: solve, reverse and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-2-12-inequalities-part-2');
  const click = async (label: string, times = 1) => {
    for (let i = 0; i < times; i += 1) await page.getByRole('button', { name: label }).click();
  };
  await expect(page.locator('#solveAnswer')).toHaveText('x < 3');
  await click('Decrease a', 3);
  await expect(page.locator('#stageTitle')).toHaveText('−2x + 1 < 7');
  await expect(page.locator('#solveAnswer')).toHaveText('x > −3');
  await expect(page.locator('#deck .metric.flip')).toContainText('reversed');

  await page.getByRole('tab', { name: '2 Reverse' }).click();
  await expect(page.locator('#stageTitle')).toHaveText('2 < 5   →   −2 > −5');

  await page.getByRole('tab', { name: '3 Practice' }).click();
  await click('Challenge 2');
  await click('Move boundary left', 3);
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(
    'Not yet. You showed x > −3. Dividing by −2 reverses the sign.',
  );
  await click('Arrow direction');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Correct: x < −3.');
  await expect(page.locator('#deck .count')).toHaveText('1 of 6 done');
  expect(await smallTargets(page)).toEqual([]);
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('multiplying decimals lab: area model, drag, related products and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-4-2-multiplying-decimals');
  await page.getByRole('button', { name: 'Increase width' }).click();
  await expect(page.locator('#sum')).toHaveText('2 + 0.5 + 0.6 + 0.15 = 3.25');
  await touchDrag(page, '#board', 0.5, 0.9);
  await expect(page.locator('#metrics')).toContainText('Height b1.5');
  await expect(page.locator('#metrics')).toContainText('Width a2.8');

  await page.getByRole('tab', { name: /Related/ }).click();
  await page.getByRole('button', { name: 'Multiply the first number by 10' }).click();
  await expect(page.locator('#relEq')).toHaveText('23 × 4.7 = 108.1');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.getByRole('button', { name: 'Challenge 5' }).click();
  for (const [answer, reply] of [
    ['10.81', 'The digits are right. Check the number of decimal places.'],
    ['1.081', 'Correct: 2 + 1 = 3 decimal places, so 1.081.'],
  ] as const) {
    await page.fill('#ans', answer);
    await page.click('#check');
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('dividing by decimals lab: jumps, scale, size, facts and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-4-3-dividing-by-decimals');
  await expect(page.locator('#m-quot .big')).toHaveText('12');
  await page.getByRole('button', { name: 'Increase the divisor by 0.05' }).click();
  await expect(page.locator('#m-quot .big')).toHaveText('≈ 11.08');
  await page.locator('#h-d').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#m-jumps .big')).toHaveText('12');

  await page.getByRole('tab', { name: /Scale/ }).click();
  await page.getByRole('button', { name: 'Make the divisor whole' }).click();
  await expect(page.locator('#m-quot .f')).toHaveText('a ÷ d = 72 ÷ 6');
  await expect(page.locator('#m-whole .big')).toHaveText('Yes');

  await page.getByRole('tab', { name: /Size/ }).click();
  for (let i = 0; i < 15; i += 1)
    await page.getByRole('button', { name: 'Decrease the graph divisor by 0.1' }).click();
  await expect(page.locator('#m-answer .big')).toHaveText('12');
  await expect(page.locator('#m-compare .big')).toHaveText('Bigger');

  await page.getByRole('tab', { name: /Facts/ }).click();
  await page.getByRole('button', { name: 'Multiply the divisor by 10' }).click();
  await expect(page.locator('#m-answer .big')).toHaveText('2.3');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.getByRole('button', { name: 'Challenge 3' }).click();
  await page.fill('#ans', '5');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'That multiplies 3.5 by 10 but 0.07 by 100. Multiply both by 100: 350 ÷ 7.',
  );
  await page.fill('#ans', '50');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText('Correct: 3.5 ÷ 0.07 = 350 ÷ 7 = 50.');
  await expect(page.locator('#done-count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('data collection lab: types, tally, boxes, classes and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-6-1-data-collection');
  const chips = page.locator('#type-chips');
  await chips.getByRole('button', { name: 'Discrete' }).click();
  await expect(page.locator('#typesMsg')).toContainText('Not discrete');
  await chips.getByRole('button', { name: 'Categorical' }).click();
  await expect(page.locator('#typesMsg')).toContainText('Correct: favourite fruit is categorical');
  await expect(page.locator('#m-1 .v')).toHaveText('1 of 8');

  await page.getByRole('tab', { name: /Tally/ }).click();
  await page.getByRole('button', { name: 'Tally a mark for Walk' }).click();
  await expect(page.locator('#tallyNote')).toHaveText('Pupil 1 said bus, not walk.');
  await page.getByRole('button', { name: 'Tally a mark for Bus' }).click();
  await expect(page.locator('#m-1 .v')).toHaveText('1 of 20');
  await page.click('#tally-rest');
  await expect(page.locator('#tallyNote')).toContainText('6 + 8 + 4 + 2 = 20');

  await page.getByRole('tab', { name: /Boxes/ }).click();
  await expect(page.locator('#m-4 .v')).toHaveText('2 boxes');
  await page
    .locator('#style-chips')
    .getByRole('button', { name: /less than 2/ })
    .click();
  await expect(page.locator('#m-2 .v')).toHaveText('0');
  await expect(page.locator('#m-4 .v')).toHaveText('1 box');
  await page.locator('[data-drag="t"]').focus();
  for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
  await expect(page.locator('#m-4 .v')).toHaveText('0 boxes');
  await page.click('#last-box');
  await expect(page.locator('#boxesNote')).toContainText('Every answer fits exactly one box.');

  await page.getByRole('tab', { name: /Classes/ }).click();
  await expect(page.locator('#classesNote')).toHaveText(
    '150.0 cm goes in 150 ≤ h < 160, which holds 9 heights.',
  );
  await page.locator('#width-chips').getByRole('button', { name: '5 cm' }).click();
  await expect(page.locator('#m-2 .v')).toHaveText('8');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.getByRole('button', { name: 'Challenge 6' }).click();
  for (const [answer, reply] of [
    ['8', 'Did you leave out 150.0 cm? The sign ≤ puts it in this class.'],
    ['x', 'Type a whole number, for example 7.'],
    ['9', 'Correct: 9 heights are at least 150 cm and less than 160 cm.'],
  ] as const) {
    await page.fill('#answerInput', answer);
    await page.click('#check');
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#done-count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('recurring decimals lab: divide, remainders, denominators, order, unit fractions and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-7-1-fractions-and-recurring-decimals');
  await page.click('#allDigits');
  await expect(page.locator('#divideWork')).toContainText('Remainder 5 came back');
  await expect(page.locator('#m-3 .v')).toHaveText('Recurring');
  for (let i = 0; i < 3; i += 1)
    await page.getByRole('button', { name: 'Decrease the denominator' }).click();
  await expect(page.locator('#m-1 .v')).toHaveText('5/8');
  await expect(page.locator('#m-2 .v')).toHaveText('0.625');
  await page.getByRole('slider', { name: /Fraction point/ }).press('ArrowRight');
  await expect(page.locator('#m-4 .f')).toContainText('simplest form 3/4');

  await page.getByRole('tab', { name: /Remainders/ }).click();
  await page.getByRole('slider', { name: /Start remainder/ }).press('ArrowLeft');
  await expect(page.locator('#cycleWork')).toContainText('5 → 2 → 4 → 0');

  await page.getByRole('tab', { name: /Denominator/ }).click();
  await page.locator('[data-tile="12"]').click();
  await expect(page.locator('#denomWork')).toContainText('12 = 2 × 2 × 3');

  await page.getByRole('tab', { name: /Order/ }).click();
  await page.click('#zoomIn');
  await page.click('#zoomIn');
  await expect(page.locator('#orderWork')).toContainText(
    'Smallest first: 2/9, 0.23, 0.23 with 23 recurring, 0.23 with 3 recurring.',
  );

  await page.getByRole('tab', { name: /Unit fractions/ }).click();
  await expect(page.locator('#unitWork')).toContainText('It recurs: 0.416 with 6 recurring.');
  await page.getByRole('button', { name: 'Increase the numerator' }).click();
  await expect(page.locator('#unitWork')).toContainText('6/12 = 6 × 1/12 = 0.5');
  await expect(page.locator('#unitWork')).toContainText('It terminates.');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.getByRole('button', { name: 'Challenge 6' }).click();
  for (const [answer, reply] of [
    ['27/99', 'That is equal to the answer, but simplify it: divide the top and bottom by 9.'],
    ['x', 'Type a fraction, for example 4/9.'],
    ['3/11', 'Correct: 3 × 1/11 = 3 × 0.0909… = 0.2727…, so it is 3/11.'],
  ] as const) {
    await page.fill('#answerInput', answer);
    await page.click('#check');
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#done-count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('sampling lab: hand, random, size, systematic, bias and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-6-2-sampling');
  await expect(page.locator('#m-pop .v')).toHaveText('200');
  await expect(page.locator('#m-n .v')).toHaveText('0');
  const stage = await page.locator('#stage').boundingBox();
  if (!stage) throw new Error('no stage');
  // A tap on the first student (centre at 56, 24 of the 400 by 262 stage) adds them to the sample.
  await page.touchscreen.tap(
    stage.x + (56 / 400) * stage.width,
    stage.y + (24 / 262) * stage.height,
  );
  await expect(page.locator('#m-n .v')).toHaveText('1');

  await page.getByRole('tab', { name: /Random/ }).click();
  await page.getByRole('button', { name: 'Bigger sample' }).click();
  await page.click('#draw');
  await expect(page.locator('#m-n .v')).toHaveText('25');
  await expect(page.locator('#randNote')).toContainText('25 students chosen');

  await page.getByRole('tab', { name: /Size/ }).click();
  await page.click('#many');
  await expect(page.locator('#m-x .k')).toHaveText('Spread of 20 estimates');

  await page.getByRole('tab', { name: /Systematic/ }).click();
  await page.locator('#sys-chips').getByRole('button', { name: 'n = 25' }).click();
  await page.getByRole('button', { name: 'Start one later' }).click();
  await page.getByRole('button', { name: 'Start one later' }).click();
  await expect(page.locator('#sysList')).toHaveText(
    'k = 200 ÷ 25 = 8. Chosen: 3, 11, 19, 27, …, 195 (25 students).',
  );
  await expect(page.locator('#m-x .v')).toHaveText('8');

  await page.getByRole('tab', { name: /Bias/ }).click();
  for (let i = 0; i < 12; i += 1)
    await page.getByRole('button', { name: 'Move the box left' }).click();
  await expect(page.locator('#biasNote')).toContainText('This sample is biased');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.getByRole('button', { name: 'Challenge 3' }).click();
  for (const [answer, reply] of [
    ['35', 'That counts one step too many. The first student is the start itself.'],
    ['x', 'Type a number, for example 12.'],
    ['27', 'Correct: 3, 11, 19, 27. That is 3 + 3 × 8 = 27.'],
  ] as const) {
    await page.fill('#answer', answer);
    await page.click('#check');
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#done-count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('fraction strategies lab: make wholes, common factor, cancel and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-7-9-making-fraction-calculations-easier');
  await page.getByRole('button', { name: 'Move 5/8 left' }).click();
  await expect(page.locator('#wholesEq')).toHaveText('3/8 + 5/8 + 2/5 + 3/5 = 2');
  await expect(page.locator('#metrics')).toContainText('Whole numbers reached1, 2');

  await page.getByRole('tab', { name: /Common factor/ }).click();
  await expect(page.locator('#shareEq')).toHaveText('3/4 × 17 + 3/4 × 3 = 3/4 × 20 = 15');
  await touchDrag(page, '#board', 0.5, 0.9);
  await expect(page.locator('#shareEq')).toHaveText('3/4 × 19 + 3/4 × 1 = 3/4 × 20 = 15');

  await page.getByRole('tab', { name: /Cancel first/ }).click();
  await expect(page.locator('#cancelEq')).toHaveText('5/6 × 3/10 = 1/2 × 1/2 = 1/4');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.getByRole('button', { name: 'Challenge 6' }).click();
  for (const [answer, reply] of [
    [
      '2 3/16',
      'That multiplies only the whole parts and the fraction parts. Use improper fractions.',
    ],
    ['3 15/16', 'Correct: 63/16 = 3 15/16, close to the estimate 4.'],
  ] as const) {
    await page.fill('#ans', answer);
    await page.click('#check');
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('sequences lab: rules, patterns, differences, position rule and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-9-1-generating-sequences');
  const click = async (label: string, times = 1) => {
    for (let i = 0; i < times; i += 1)
      await page.getByRole('button', { name: label, exact: true }).click();
  };
  await expect(page.locator('#metrics')).toContainText('5 + 5 × 4 = 25');
  // Point 2 by keyboard: two steps down makes the rule add 2.
  await page.locator('#handles [data-h="1"] .hit').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#stageName')).toHaveText('add 2');
  await click('Multiply');
  await expect(page.locator('#metrics')).toContainText('5 × 2⁵ = 160');
  await expect(page.locator('#metrics')).toContainText('No');

  await page.getByRole('tab', { name: /Patterns/ }).click();
  await click('Matchstick triangles');
  // A finger drag of the pattern's end far to the right: the largest pattern, 8 triangles.
  const hit = page.locator('#handles [data-h="0"] .hit');
  await hit.scrollIntoViewIfNeeded();
  const box = await hit.boundingBox();
  if (!box) throw new Error('no handle');
  const cdp = await page.context().newCDPSession(page);
  const at = (dx: number) => [{ x: box.x + box.width / 2 + dx, y: box.y + box.height / 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
  for (let i = 1; i <= 10; i += 1)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(30 * i) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.locator('#pnOut')).toHaveText('8');
  await expect(page.locator('#metrics')).toContainText('3 + (8 − 1) × 2 = 17');

  await page.getByRole('tab', { name: /Growing/ }).click();
  await click('Triangular numbers');
  await click('Bigger pattern', 2);
  await expect(page.locator('#metrics')).toContainText('Dots21');
  await expect(page.locator('#metrics')).toContainText('Next difference+7');

  await page.getByRole('tab', { name: /Position/ }).click();
  await click('Next position', 6);
  await expect(page.locator('#metrics')).toContainText('3 × 10 + 2 = 32');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Challenge 5');
  for (const [answer, reply] of [
    ['36', 'That is 3 × 12. Now subtract 1.'],
    ['x', 'Type a whole number, for example 20.'],
    ['35', 'Correct: 3 × 12 − 1 = 36 − 1 = 35.'],
  ] as const) {
    await page.fill('#answer', answer);
    await click('Check');
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#doneCount')).toHaveText('1 of 8 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":8}']);
  await click('Challenge 8');
  for (const [answer, reply] of [
    ['2.125', 'You undid the steps in the wrong order. Undo "add 1" first, then halve.'],
    ['3', 'Correct: 31 − 1 = 30 and 30 ÷ 2 = 15, then 7, then 3. Check: 3, 7, 15, 31.'],
  ] as const) {
    await page.fill('#answer', answer);
    await click('Check');
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#doneCount')).toHaveText('2 of 8 done');
  expect(lab.problems).toEqual([]);
});

test('nth term lab: rule, difference, is it a term, patterns and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-9-3-using-the-nth-term');
  await expect(page.locator('#metrics')).toContainText('nth term4n − 1');
  await expect(page.locator('#metrics')).toContainText('Term 1039');
  await page.getByRole('button', { name: /^Term 2/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#metrics')).toContainText('nth term3n');
  await page.getByRole('button', { name: /^Term 1/ }).focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('#metrics')).toContainText('nth term2n + 2');

  await page.getByRole('tab', { name: /Is it a term/ }).click();
  await page.locator('#s-T').fill('27');
  await expect(page.locator('#metrics')).toContainText('Yes, term 7');
  await page.locator('#s-T').fill('30');
  await expect(page.locator('#metrics')).toContainText('n is not a whole number');

  await page.getByRole('tab', { name: /Patterns/ }).click();
  await page.locator('#s-k').fill('5');
  await expect(page.locator('#metrics')).toContainText('Border tiles16');

  await page.getByRole('tab', { name: /Practice/ }).click();
  for (const [answer, reply] of [
    ['40', 'That is 4 × 10. Now subtract 1.'],
    ['39', 'Correct: 4 × 10 − 1 = 39.'],
  ] as const) {
    await page.fill('#ans', answer);
    await page.getByRole('button', { name: 'Check' }).click();
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#counter')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('functions lab: machine, backwards, table, forms and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-9-4-representing-functions');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await touchDrag(page, '#plot', 0.1, 0.5);
  await expect(page.locator('#xval')).toHaveText('x = 5');
  await expect(page.locator('#metrics')).toContainText('Output16');
  await click('Add first');
  await expect(page.locator('#eq')).toContainText('y = 3(x + 1)');
  await expect(page.locator('#metrics')).toContainText('Output18');

  await page.getByRole('tab', { name: /Backwards/ }).click();
  await click('Increase output');
  await expect(page.locator('#xval')).toHaveText('y = 21');
  await expect(page.locator('#metrics')).toContainText('x = y ÷ 3 − 1');

  await page.getByRole('tab', { name: /Table/ }).click();
  await expect(page.locator('#metrics')).toContainText('Outputs go up by3');

  await page.getByRole('tab', { name: /More forms/ }).click();
  await click('y = x²');
  await click('Increase input');
  await expect(page.locator('#metrics')).toContainText('Same output from−3');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Challenge 1');
  for (let i = 0; i < 7; i += 1) await click('Increase input');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(/^Yes/);
  await click('Challenge 6');
  await click('x = y ÷ 3 + 6');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(/^Not yet/);
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  expect(await smallTargets(page)).toEqual([]);
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('functions lab: table and line, reading, other forms, solving and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-11-1-functions');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await click('Plot P');
  await expect(page.locator('#feedback')).toHaveText(
    'P is at x = 1. The next input is x = −2: move P across first.',
  );
  for (let i = 0; i < 3; i += 1) await click('Move left');
  for (let i = 0; i < 4; i += 1) await click('Move down');
  await click('Plot P');
  await expect(page.locator('#feedback')).toHaveText('Plotted (−2, −3): 2 × (−2) + 1 = −3.');
  for (let i = 0; i < 5; i += 1) await click('Show me');
  await click('Join with a ruler');
  await expect(page.locator('#trow-y')).toHaveText('y−3−11357');
  await expect(page.locator('#fnline')).toHaveCount(1);

  await page.getByRole('tab', { name: /Read/ }).click();
  await touchDrag(page, '#plot', 0.5, 0.5);
  await expect(page.locator('#metrics')).toContainText('Output');
  await click('Output to input');
  for (let i = 0; i < 3; i += 1) await click('Larger');
  await expect(page.locator('#metrics')).toContainText('x = 3.5');

  await page.getByRole('tab', { name: /Other forms/ }).click();
  await expect(page.locator('#metrics')).toContainText('not on it');
  await click('Move down');
  await click('Move right');
  await expect(page.locator('#pos')).toHaveText('P (4, 4)');
  await expect(page.locator('#metrics')).toContainText('not on it');
  await page.locator('#formsPick button').nth(1).click();
  await expect(page.locator('#metrics')).toContainText('on the line');

  await page.getByRole('tab', { name: /Solve/ }).click();
  for (let i = 0; i < 6; i += 1) await click('Larger');
  await expect(page.locator('#hintline')).toHaveText('The line reaches y = 7 at (3, 7), so x = 3.');
  expect(await smallTargets(page)).toEqual([]);

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Move right');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(
    'Not yet. P has the input x = 1. Read the question again.',
  );
  await click('Move right');
  for (let i = 0; i < 5; i += 1) await click('Move up');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Yes: (2, 5) lies on y = 3x − 1.');
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('plotting graphs lab: scale, across and up, intercepts, real life and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-11-2-plotting-graphs');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await expect(page.locator('#metrics')).toContainText('4 of 7');
  await click('2 a square');
  await expect(page.locator('#metrics')).toContainText('7 of 7');
  await click('Larger');
  await expect(page.locator('#metrics')).toContainText('3 × 1.5 − 2 = 2.5');

  await page.getByRole('tab', { name: /Across and up/ }).click();
  await expect(page.locator('#eq')).toHaveText('y = 3');
  await click('Vertical');
  await click('Move left');
  await click('Move left');
  await click('Move left');
  await click('Move left');
  await expect(page.locator('#eq')).toHaveText('x = −2');
  await click('Both');
  await expect(page.locator('#metrics')).toContainText('(−2, 3)');

  await page.getByRole('tab', { name: /Intercepts/ }).click();
  await expect(page.locator('#fnline')).toHaveCount(0);
  for (let i = 0; i < 5; i += 1) await click('Move A up');
  for (let i = 0; i < 3; i += 1) await click('Move B right');
  await expect(page.locator('#fnline')).toHaveCount(1);
  await expect(page.locator('#metrics')).toContainText('Check (2, 3)');

  await page.getByRole('tab', { name: /Real life/ }).click();
  await expect(page.locator('#metrics')).toContainText('190 pounds');
  await touchDrag(page, '#plot', 0.5, 0.2);
  await page.locator('#realPick').getByRole('button', { name: 'Two plans' }).click();
  for (let i = 0; i < 10; i += 1) await click('Smaller');
  for (let i = 0; i < 4; i += 1) await click('Larger');
  await expect(page.locator('#metrics')).toContainText('the same');
  await page.locator('#realPick').getByRole('button', { name: 'Miles to km' }).click();
  await expect(page.locator('#metrics')).toContainText('1.6 × 25 = 40');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Check');
  await expect(page.locator('#feedback')).toContainText('Not yet');
  for (let i = 0; i < 4; i += 1) await click('Move left');
  for (let i = 0; i < 3; i += 1) await click('Move down');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Yes: (−4, −3) is right.');
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('gradient and intercept lab: rise and run, y = mx + c, parallel, two points and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-11-3-gradient-and-intercept');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await expect(page.locator('#metrics')).toContainText('rise ÷ run = 6 ÷ 3');
  await click('Move right');
  await expect(page.locator('#metrics')).toContainText('rise ÷ run = 6 ÷ 4 = 1.5');
  await click('Move A');
  for (let i = 0; i < 6; i += 1) await click('Move up');
  await expect(page.locator('#hintline')).toHaveText('The line goes flat: zero.');
  await click('Move B');
  for (let i = 0; i < 10; i += 1) await click('Move down');
  await expect(page.locator('#pos')).toHaveText('B (5, −3)');
  await expect(page.locator('#hintline')).toHaveText('The line goes downhill: negative.');
  await touchDrag(page, '#plot', 0.5, 0.6);
  await expect(page.locator('#metrics')).toContainText('Run');

  await page.getByRole('tab', { name: /y = mx \+ c/ }).click();
  await expect(page.locator('#eq')).toHaveText('y = x + 1');
  await click('Larger gradient');
  await expect(page.locator('#metrics')).toContainText('rise 3 ÷ run 2 = 1.5');
  for (let i = 0; i < 3; i += 1) await click('Lower intercept');
  await expect(page.locator('#pos')).toHaveText('m = 32, c = −2');

  await page.getByRole('tab', { name: /Parallel/ }).click();
  await expect(page.locator('#metrics')).toContainText('they meet');
  for (let i = 0; i < 3; i += 1) await click('Smaller gradient');
  await expect(page.locator('#hintline')).toHaveText(
    'Same gradient, different intercept: parallel lines never meet.',
  );

  await page.getByRole('tab', { name: /Two points/ }).click();
  await expect(page.locator('#eq')).toHaveText('y = −2x + 3');
  await click('Move right');
  await expect(page.locator('#eq')).toHaveText('y = −32x + 72');
  expect(await smallTargets(page)).toEqual([]);

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Not yet. Your line has gradient 1.');
  for (let i = 0; i < 4; i += 1) await click('Move up');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Yes: y = 3x − 2 has gradient 3.');
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  await click('Challenge 3');
  await click('Move down');
  await click('Move A');
  await click('Move right');
  await click('Move down');
  await expect(page.locator('#pos')).toHaveText('A (1, −1)');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(
    'Not yet. The line is right, but A is not on the y-intercept. Move A to where the line crosses the y-axis.',
  );
  await click('Move left');
  await click('Move down');
  await click('Move down');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Yes: y = 2x − 3 has gradient 2.');
  await expect(page.locator('#count')).toHaveText('2 of 6 done');
  expect(await lab.messages()).toEqual([
    '{"type":"lab-progress","done":1,"total":6}',
    '{"type":"lab-progress","done":2,"total":6}',
  ]);
  expect(lab.problems).toEqual([]);
});

test('bearings lab: bearing, compass, back bearing, two legs and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-14-1-bearings');
  for (let i = 0; i < 5; i += 1) await page.getByRole('button', { name: 'Turn clockwise' }).click();
  await expect(page.locator('#bearing-out')).toHaveText('070°');
  await expect(page.locator('#metrics')).toContainText('Anticlockwise from north290°');
  await expect(page.locator('#metrics')).toContainText('Bearing of A from B250°');

  await page.getByRole('tab', { name: /Compass/ }).click();
  await page.getByRole('button', { name: 'SW', exact: true }).click();
  await expect(page.locator('#metrics')).toContainText('Bearing225°');

  await page.getByRole('tab', { name: /Back/ }).click();
  await page.getByRole('button', { name: 'Co-interior angles' }).click();
  await expect(page.locator('#metrics')).toContainText('70° + 110°');

  await page.getByRole('tab', { name: /Two legs/ }).click();
  await expect(page.locator('#metrics')).toContainText('Angle ABC80°');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.click('#next');
  await page.fill('#answer', '110');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'That turns anticlockwise. Bearings turn clockwise from north.',
  );
  await page.fill('#answer', '250');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText('Correct: 360° − 110° = 250°.');
  await expect(page.locator('#done-count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('enlargement lab: rays, lengths, centre, smaller, area and practice', async ({ page }) => {
  const lab = await openLab(page, 'y8-14-9-enlarging-shapes');
  const metrics = page.locator('#metrics');
  const click = async (label: string) =>
    page.getByRole('button', { name: label, exact: true }).click();
  await expect(metrics).toContainText('A (3, 2) → A′(5, 3)');
  await click('Scale factor 3');
  await expect(metrics).toContainText('A (3, 2) → A′(7, 4)');

  // A finger drag of corner A one square left: from O(1, 1) it is 1 right, 1 up; times 3.
  const hit = page.locator('#handles [data-i="0"] .hit');
  await hit.scrollIntoViewIfNeeded();
  const box = await hit.boundingBox();
  const stage = await page.locator('#stage').boundingBox();
  if (!box || !stage) throw new Error('no stage');
  const unit = stage.width / 14;
  const cdp = await page.context().newCDPSession(page);
  const at = (dx: number) => [{ x: box.x + box.width / 2 + dx, y: box.y + box.height / 2 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
  for (let i = 1; i <= 10; i += 1)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: at((-unit * i) / 10),
    });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(metrics).toContainText('A (2, 2) → A′(4, 4)');

  await page.getByRole('tab', { name: /Lengths/ }).click();
  await expect(metrics).toContainText('AB 2A′B′ 6');
  await expect(metrics).toContainText('A ≈ 63°, A′ ≈ 63°');

  await page.getByRole('tab', { name: /Find the centre/ }).click();
  await click('Draw the lines');
  await expect(page.locator('#stageNote')).toHaveText(
    'The lines meet at (2, 1): the centre of enlargement.',
  );

  await page.getByRole('tab', { name: /Smaller/ }).click();
  await expect(metrics).toContainText('A (4, 2) → A′(2, 1)');
  await click('Start from: Centre inside');
  await expect(metrics).toContainText('A (4, 3) → A′(5, 4)');

  await page.getByRole('tab', { name: /Perimeter/ }).click();
  await click('Scale factor 3');
  await expect(metrics).toContainText('8 × 3 = 24: × k');
  await expect(metrics).toContainText('4 × 9 = 36: × k²');

  await page.getByRole('tab', { name: /Practice/ }).click();
  for (const [answer, reply] of [
    ['(6, 4)', 'That doubles the coordinates of A. Double the moves from O(1, 1) instead.'],
    ['(5, 3)', 'Correct: (5, 3).'],
  ] as const) {
    await page.fill('#answer', answer);
    await click('Check');
    await expect(page.locator('#feedback')).toHaveText(reply);
  }
  await expect(page.locator('#doneCount')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('interpreting graphs lab: journey, two journeys, conversion, two prices, filling and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-11-4-interpreting-graphs');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await expect(page.locator('#metrics')).toContainText('18 km/h');
  await expect(page.locator('#metrics')).toContainText('14.4 km/h');
  await click('Move down');
  await expect(page.locator('#pos')).toHaveText('P1 (20, 5.5)');
  await expect(page.locator('#metrics')).toContainText('16.5 km/h');
  await click('Move point 2');
  await expect(page.locator('#pos')).toHaveText('P2 (35, 6)');
  await touchDrag(page, '#plot', 0.5, 0.6);
  await expect(page.locator('#metrics')).toContainText('Part 3');

  await page.getByRole('tab', { name: /Two journeys/ }).click();
  await expect(page.locator('#metrics')).toContainText('passes at 15 min, 1.25 km');
  await page.locator('#right').click();
  await expect(page.locator('#metrics')).toContainText('passes at ≈ 17.14 min');

  await page.getByRole('tab', { name: /Conversion/ }).click();
  await expect(page.locator('#eq')).toHaveText('25 °C is 77 °F');
  await page.locator('#right').click();
  await expect(page.locator('#eq')).toHaveText('30 °C is 86 °F');
  await click('Start from degrees Fahrenheit');
  await expect(page.locator('#eq')).toHaveText('140 °F is 60 °C');

  await page.getByRole('tab', { name: /Two prices/ }).click();
  await expect(page.locator('#eq')).toHaveText('Shop B: C = 15h');
  await expect(page.locator('#metrics')).toContainText('same cost at 4 hours, 60 pounds');
  await page.locator('#up').click();
  await expect(page.locator('#eq')).toHaveText('Shop B: C = 15h + 5');
  await expect(page.locator('#metrics')).toContainText('same cost at 3 hours, 50 pounds');
  await click("Move shop B's charge per hour");
  await page.locator('#down').click();
  await page.locator('#down').click();
  await page.locator('#down').click();
  await page.locator('#down').click();
  await page.locator('#down').click();
  await expect(page.locator('#metrics')).toContainText('parallel: they never cross');

  await page.getByRole('tab', { name: /Filling/ }).click();
  await expect(page.locator('#eq')).toHaveText('Wide, then narrow: 4 s, depth 1');
  await click('Cone');
  await expect(page.locator('#eq')).toHaveText('Cone: 4 s, depth 2.95');
  expect(await smallTargets(page)).toEqual([]);

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(
    'Not yet. Point 1 is at (10, 1). Read that part of the story again.',
  );
  for (const name of ['Move right', 'Move right', 'Move up', 'Move up']) await click(name);
  await click('Move point 2');
  for (const name of ['Move up', 'Move up']) await click(name);
  await click('Move point 3');
  await click('Move left');
  for (let i = 0; i < 4; i += 1) await click('Move up');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(
    'Yes: the corners (20, 2), (30, 2), (45, 3) tell the story.',
  );
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('volume of prisms lab: triangular, litres, any prism, missing length and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-15-4-calculating-the-volume-of-prisms');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await expect(page.locator('#eq')).toHaveText('V = 12 × 5 = 60 cm³');
  await click('Length');
  await click('Move right');
  await expect(page.locator('#metrics')).toContainText('72 cm³');
  await click('Top corner');
  await click('Move right');
  await click('Move right');
  await expect(page.locator('#pos')).toHaveText('(4, 4)');
  await expect(page.locator('#eq')).toHaveText('V = 12 × 6 = 72 cm³');
  // One finger on the top corner, dragged to the left.
  await touchDrag(page, '#stage', 0.37, 0.2);
  await expect(page.locator('#pos')).not.toHaveText('(4, 4)');

  await page.getByRole('tab', { name: /Litres/ }).click();
  await expect(page.locator('#metrics')).toContainText('60 000 cm³');
  await expect(page.locator('#metrics')).toContainText('60 litres');

  await page.getByRole('tab', { name: /Any prism/ }).click();
  await click('L-shape');
  await expect(page.locator('#metrics')).toContainText('6 × 2 + 2 × 3');
  await expect(page.locator('#eq')).toHaveText('V = 18 × 4 = 72 cm³');

  await page.getByRole('tab', { name: /Missing length/ }).click();
  for (let i = 0; i < 4; i += 1) await click('Move right');
  await expect(page.locator('#feedback')).toHaveText('Yes: 60 ÷ 12 = 5, so the length is 5 cm.');
  expect(await smallTargets(page)).toEqual([]);

  await page.getByRole('tab', { name: /Practice/ }).click();
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText(
    'This prism has a volume of 8 cm³. You need 24 cm³.',
  );
  await click('Length');
  for (let i = 0; i < 4; i += 1) await click('Move right');
  await click('Check');
  await expect(page.locator('#feedback')).toHaveText('Correct: 4 × 6 = 24 cm³.');
  await expect(page.locator('#count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});

test('surface area lab: prism, pyramid, cylinder and practice', async ({ page }) => {
  const lab = await openLab(
    page,
    'y8-15-5-calculating-the-surface-area-of-triangular-prisms-pyramids-and-cylinders',
  );
  await expect(page.locator('#metrics')).toContainText('108 cm²');
  await page.locator('#h1').focus();
  for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowUp');
  await expect(page.locator('#len-out')).toHaveText('10 cm');
  await expect(page.locator('#metrics')).toContainText('132 cm²');

  await page.getByRole('tab', { name: /Pyramid/ }).click();
  await expect(page.locator('#metrics')).toContainText('96 cm²');
  await page.getByRole('button', { name: 'Triangle base' }).click();
  await expect(page.locator('#metrics')).toContainText('60.6 cm²');

  await page.getByRole('tab', { name: /Cylinder/ }).click();
  await expect(page.locator('#metrics')).toContainText('66π ≈ 207.35 cm²');
  await page.getByRole('button', { name: 'No lid' }).click();
  await expect(page.locator('#metrics')).toContainText('57π ≈ 179.07 cm²');
  await touchDrag(page, '#ht', 0.5, 0.99);
  await expect(page.locator('#ht-out')).toHaveText('10 cm');
  await page.getByRole('button', { name: 'Solid' }).click();
  await expect(page.locator('#stage-title')).toHaveText('A cylinder');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.fill('#answer', '144');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'That has only one triangle end. A prism has two.',
  );
  await page.fill('#answer', '168');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText('Correct: 48 + 120 = 168 cm².');
  await expect(page.locator('#done-count')).toHaveText('1 of 6 done');
  for (let i = 0; i < 4; i += 1) await page.click('#next');
  await expect(page.locator('#ch-text')).toContainText('Use the π key on your calculator.');
  await page.fill('#answer', '376.8 cm2');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText('Try again.');
  await page.fill('#answer', '377 cm2');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'Correct: 50π + 70π = 120π = 376.99…, so 377.0 cm².',
  );
  await expect(page.locator('#done-count')).toHaveText('2 of 6 done');
  expect(await lab.messages()).toEqual([
    '{"type":"lab-progress","done":1,"total":6}',
    '{"type":"lab-progress","done":2,"total":6}',
  ]);
  expect(lab.problems).toEqual([]);
});

test('representing data lab: bar or pie, two sets, choose, misleading and practice', async ({
  page,
}) => {
  const lab = await openLab(page, 'y8-16-9-representing-data');
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await expect(page.locator('#metrics')).toContainText('40 ÷ 120 × 360° = 120°');
  for (let i = 0; i < 5; i += 1) await click('Raise the bar');
  await expect(page.locator('#metrics')).toContainText('45 ÷ 125 × 360° = 129.6°');
  await click('Pie chart');
  await expect(page.locator('#draw .sector')).toHaveCount(5);
  expect(await smallTargets(page)).toEqual([]);

  await page.getByRole('tab', { name: /Two sets/ }).click();
  await click('Percentages');
  await expect(page.locator('#metrics')).toContainText('12 ÷ 30 × 100%');
  await expect(page.locator('#metrics')).toContainText('35%');

  await page.getByRole('tab', { name: /Choose/ }).click();
  await click('Pie chart');
  await expect(page.locator('#metrics')).toContainText('Best fit');
  await click('Next question');
  await click('Pie chart');
  await expect(page.locator('#metrics')).toContainText('Poor fit');

  await page.getByRole('tab', { name: /Misleading/ }).click();
  await page.locator('#start').fill('80');
  await expect(page.locator('#metrics')).toContainText('3 times as tall');
  await expect(page.locator('#metrics')).toContainText('1.10 times as many');
  await click('Pictures');
  await expect(page.locator('#metrics')).toContainText('4 times as big');

  await page.getByRole('tab', { name: /Practice/ }).click();
  await page.click('#next');
  await page.fill('#answer', '20');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText(
    'That is the number of students. The angle is a share of 360°.',
  );
  await page.fill('#answer', '100');
  await page.click('#check');
  await expect(page.locator('#feedback')).toHaveText('Correct: 20 ÷ 72 × 360° = 20 × 5° = 100°.');
  await expect(page.locator('#done-count')).toHaveText('1 of 6 done');
  expect(await lab.messages()).toEqual(['{"type":"lab-progress","done":1,"total":6}']);
  expect(lab.problems).toEqual([]);
});
