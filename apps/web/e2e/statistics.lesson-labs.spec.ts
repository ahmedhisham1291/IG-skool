// The lesson labs of Learner 8, chapter 16 (Interpreting and discussing results), played by touch:
// the chart each lab is built round, then every question with its usual mistakes.
import { expect, test } from '@playwright/test';

import { touchDragTo } from './lab-helpers';
import { openPlainLab, type PlainLab, playPractice, playQuestions } from './plain-lab';

const times = async (lab: PlainLab, name: string, n: number) => {
  for (let i = 0; i < n; i += 1) await lab.tap(name);
};
const says = (lab: PlainLab, words: string) => expect(lab.feedback).toContainText(words);
const next = async (lab: PlainLab) => {
  await lab.fits();
  await lab.page.getByRole('button', { name: /^Next/ }).last().tap();
};
/** A tile or button by its place, for names with signs that a label would spell out. */
const tile = (lab: PlainLab, i: number) => lab.page.locator('#act .tile').nth(i).tap();

/** Sets each bar or point with the arrows, after a wrong Check and one drag. */
async function drawIt(lab: PlainLab, want: number[], by: number, unit: number) {
  await lab.tap('Check');
  await says(lab, 'Read the table again');
  await touchDragTo(lab.page, '[data-h="b0"]', '#scene', { x: unit, y: 0.45 });
  for (const [i, w] of want.entries()) {
    const at = async () =>
      Number(/: ([\d.]+)$/.exec((await lab.page.locator('.move output').textContent()) ?? '')?.[1]);
    while ((await at()) < w) await lab.tap('Higher');
    while ((await at()) > w) await lab.tap('Lower');
    expect(await at()).toBeCloseTo(w, by < 1 ? 2 : 0);
    if (i < want.length - 1) await lab.tap('Next one');
  }
  await lab.fits();
  await lab.tap('Check');
}

interface Walk {
  slug: string;
  steps: (((lab: PlainLab) => Promise<void>) | string)[];
}
const S = 'y8-16-';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-frequency-diagrams`,
    steps: [
      async (lab) => {
        await tile(lab, 1);
        await says(lab, '3 is too small');
        for (const c of [0, 1, 2, 0, 1, 1, 2, 1, 1, 2, 0, 1]) await tile(lab, c);
        await says(lab, '3 + 6 + 3 = 12');
        await next(lab);
      },
      async (lab) => {
        await drawIt(lab, [2, 5, 9, 7], 1, 0.22);
        await says(lab, 'On most days');
        await next(lab);
      },
      'read',
    ],
  },
  {
    slug: `${S}1-0b-frequency-diagrams-measured-data`,
    steps: [
      async (lab) => {
        await tile(lab, 0);
        await tile(lab, 1);
        await says(lab, '5 is not in this class');
        for (const c of [0, 1, 1, 2, 2, 1, 3, 3, 2, 0, 1]) await tile(lab, c);
        await says(lab, 'because of the sign');
        await next(lab);
      },
      'ends',
      async (lab) => {
        await drawIt(lab, [3, 7, 8, 4], 1, 0.22);
        await says(lab, '22 students');
        await next(lab);
      },
    ],
  },
  {
    slug: `${S}2-0a-time-series-graphs`,
    steps: [
      async (lab) => {
        await drawIt(lab, [10, 15, 30, 25, 5], 5, 0.2);
        await says(lab, 'down by 20');
        await next(lab);
      },
      'read',
    ],
  },
  {
    slug: `${S}2-0b-time-series-graphs-compare-and-estimate`,
    steps: [
      async (lab) => {
        await lab.tap('Here');
        await says(lab, 'not the same');
        await times(lab, 'Earlier', 2);
        await lab.tap('Here');
        await next(lab);
        await times(lab, 'Earlier', 3);
        await lab.tap('Here');
        await says(lab, '28');
        await next(lab);
        await lab.tap('Here');
        await says(lab, 'Blue must be above gold');
        await times(lab, 'Later', 6);
        await lab.tap('Here');
        await says(lab, 'In July');
        await next(lab);
      },
      'between',
      'predict',
    ],
  },
  {
    slug: `${S}3-0a-stem-and-leaf-diagrams`,
    steps: [
      async (lab) => {
        await tile(lab, 3);
        await says(lab, '2 tens and 3');
        await tile(lab, 2);
        await tile(lab, 1);
        await says(lab, '8 has no tens');
        for (const r of [0, 3, 2, 1, 2, 3, 1]) await tile(lab, r);
        await says(lab, '31 comes twice');
        await next(lab);
      },
      'read',
    ],
  },
  {
    slug: `${S}3-0b-stem-and-leaf-diagrams-the-best-average`,
    steps: [
      async (lab) => {
        await times(lab, 'Much bigger', 3);
        await says(lab, 'The mean is 20');
        await next(lab);
        await times(lab, 'Much bigger', 5);
        await says(lab, 'The median did not move');
        await next(lab);
        await times(lab, 'Much smaller', 12);
        await says(lab, 'pulls the mean down');
        await next(lab);
      },
      'mean',
    ],
  },
  {
    slug: `${S}4-0a-comparing-pie-charts`,
    steps: [
      async (lab) => {
        await times(lab, 'More people', 4);
        await says(lab, 'when the totals are the same');
        await next(lab);
        await times(lab, 'Fewer people', 3);
        await says(lab, 'half the number');
        await next(lab);
        await times(lab, 'More people', 9);
        await says(lab, 'A smaller sector');
        await next(lab);
      },
      'work',
      'compare',
    ],
  },
  {
    slug: `${S}4-0b-pie-charts-find-the-total`,
    steps: [
      async (lab) => {
        await times(lab, 'One copy more', 4);
        await says(lab, '5 × 12 = 60 people');
        await next(lab);
        await times(lab, 'One copy more', 8);
        await says(lab, '9 × 5 = 45 votes');
        await next(lab);
        await times(lab, 'One copy more', 2);
        await says(lab, '3 × 30 = 90 students');
        await next(lab);
      },
      'one',
      'percent',
    ],
  },
  {
    slug: `${S}5-0a-choosing-a-chart`,
    steps: [
      async (lab) => {
        await lab.tap('Compound bars');
        await lab.tap('This one answers it best');
        await says(lab, 'does not start at 0');
        await lab.tap('Dual bars');
        await lab.tap('This one answers it best');
        await next(lab);
        await lab.tap('Compound bars');
        await lab.tap('This one answers it best');
        await says(lab, 'Robots, with 17');
        await next(lab);
        await lab.tap('Pie of 8A');
        await lab.fits();
        await lab.tap('This one answers it best');
        await says(lab, 'half of the circle');
        await next(lab);
      },
      'read',
    ],
  },
  {
    slug: `${S}5-0b-misleading-graphs`,
    steps: [
      async (lab) => {
        await times(lab, 'Start higher', 2);
        await says(lab, '3 times as high');
        await next(lab);
        await times(lab, 'Start lower', 3);
        await says(lab, 'nearly the same');
        await next(lab);
      },
      'picture',
    ],
  },
  {
    slug: `${S}5-0c-choosing-a-chart-change-links-and-groups`,
    steps: [
      async (lab) => {
        await lab.tap('Pie chart');
        await lab.fits();
        await lab.tap('This one answers it best');
        await says(lab, 'This pie means nothing');
        await lab.tap('Time series');
        await lab.tap('This one answers it best');
        await next(lab);
        await lab.tap('Scatter graph');
        await lab.tap('This one answers it best');
        await says(lab, 'a link');
        await next(lab);
        await lab.tap('Stem-and-leaf');
        await lab.fits();
        await lab.tap('This one answers it best');
        await says(lab, 'far too long');
        await lab.tap('Frequency diagram');
        await lab.tap('This one answers it best');
        await next(lab);
        await lab.tap('Stem-and-leaf');
        await lab.tap('This one answers it best');
        await says(lab, 'keeps every value');
        await next(lab);
      },
      'venn',
    ],
  },
  {
    slug: `${S}6-0a-comparing-with-averages-and-range`,
    steps: [
      async (lab) => {
        const move = async (from: string, to: string) => {
          await lab.tap(`Take: ${from}`);
          await lab.tap(`Give: ${to}`);
        };
        await move('Game 1', 'Game 2');
        await move('Game 1', 'Game 2');
        await move('Game 1', 'Game 4');
        await says(lab, 'the mean is 4');
        await next(lab);
        await expect(lab.page.getByRole('button', { name: 'Take: G 2' })).toBeDisabled();
        for (let i = 0; i < 2; i += 1) await move('G 1', 'G 2');
        await move('G 1', 'G 2');
        await move('G 3', 'G 5');
        await says(lab, 'counts too');
        await next(lab);
      },
      'compare',
    ],
  },
  {
    slug: `${S}6-0b-using-statistics-choose-the-average`,
    steps: [
      async (lab) => {
        await lab.tap('9');
        await says(lab, 'a smaller number');
        for (const n of ['4', '4', '7', '9', '12']) await lab.tap(n);
        await says(lab, 'The median is 7');
        await next(lab);
        for (const n of ['2', '5', '6', '9']) await lab.tap(n);
        await says(lab, 'halfway between 5 and 6: 5.5');
        await next(lab);
        for (const n of ['8', '8', '9', '10', '11', '30']) await lab.tap(n);
        await says(lab, '9.5');
        await next(lab);
      },
      'table',
    ],
  },
];

for (const { slug, steps } of WALKS) {
  test(`${slug}: the steps`, async ({ page }) => {
    const lab = await openPlainLab(page, slug);
    for (const step of steps) {
      if (typeof step !== 'string') {
        await step(lab);
        continue;
      }
      await playQuestions(lab, slug, step, 'Next task');
      await next(lab);
    }
    await expect(page.locator('.tab[data-tab="practice"]')).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
  test(`${slug}: the practice`, async ({ page }) => {
    await playPractice(await openPlainLab(page, slug), slug);
  });
}
