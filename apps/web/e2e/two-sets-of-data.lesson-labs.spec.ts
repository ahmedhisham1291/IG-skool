// The lesson labs of Learner 9, chapter 15 (Interpreting and discussing results), played by touch: the blocks
// each lab is built round, then every question with its usual mistakes.
import { expect, test } from '@playwright/test';

import { openPlainLab, type PlainLab, playPractice, playQuestions } from './plain-lab';

const says = (lab: PlainLab, words: string) => expect(lab.feedback).toContainText(words);
const next = async (lab: PlainLab) => {
  await lab.fits();
  await lab.page.getByRole('button', { name: /^Next/ }).last().tap();
};
/** Taps these buttons, reads the end of the task and goes on. */
const play = async (lab: PlainLab, names: string[], end: string) => {
  for (const name of names) await lab.tap(name);
  await says(lab, end);
  await next(lab);
};

interface Walk {
  slug: string;
  steps: (((lab: PlainLab) => Promise<void>) | string)[];
}
const S = 'y8-15-';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-frequency-polygons`,
    steps: [
      async (lab) => {
        await lab.tap('Over 0');
        await says(lab, '0 is the start of the class');
        await lab.tap('Over 10');
        await says(lab, '10 is the end of the class');
        const over = (list: number[]) => list.map((n) => `Over ${n}`);
        await play(lab, over([5, 15, 25, 35, 45]), 'over the middle of its class');
        await play(lab, over([5, 7, 9, 11]), '(4 + 6) ÷ 2 = 5');
        await play(lab, over([3.1, 3.3, 3.5, 3.7]), '(3 + 3.2) ÷ 2 = 3.1');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-scatter-graphs`,
    steps: [
      async (lab) => {
        const [down, up] = ['Left end down', 'Left end up'];
        const [low, high] = ['Right end down', 'Right end up'];
        await play(lab, [up, down, down, down, down, high, high, high, high], 'positive');
        await play(lab, [up, up, up, low, low, low, low], 'negative');
        await play(lab, [down, down, down, high, high, high], 'seven blue points');
      },
      'read',
    ],
  },
  {
    slug: `${S}3-0a-back-to-back-stem-and-leaf-diagrams`,
    steps: [
      async (lab) => {
        await lab.tap('Stem 1');
        await says(lab, '5 has no tens');
        await lab.tap('Stem 0');
        await lab.tap('Stem 0');
        await lab.tap('Stem 2');
        await says(lab, '12 is 1 ten and 2');
        const rows = [1, 1, 1, 2, 2, 2, 3].map((n) => `Stem ${n}`);
        await play(lab, rows, '24 is there twice');
      },
      'read',
    ],
  },
  {
    slug: `${S}4-0a-statistics-for-grouped-data`,
    steps: [
      async (lab) => {
        const places = ['All at the middle', 'All at the end', 'All at the middle'];
        await play(lab, places, 'between 11 and 21');
        await play(lab, places, 'Between 12.2 and 14.2');
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0a-comparing-two-sets-of-data`,
    steps: [
      async (lab) => {
        const best = 'This one answers it best';
        await lab.tap('Percentage bars');
        await lab.tap(best);
        await says(lab, 'The number of children is not there');
        await play(lab, ['Dual bars', best], '14 − 6 = 8');
        await lab.tap(best);
        await says(lab, '8F has more children');
        await play(lab, ['Percentage bars', best], '50% in 8E');
        await play(lab, ['Two polygons', 'Stem-and-leaf', best], '25 for team A');
        await play(lab, ['Scatter graph', best], 'go up to the right');
      },
      'read',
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
