// The lesson labs of Learner 8, chapter 12 (Ratio and proportion), played by touch: the blocks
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
const S = 'y8-12-';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-simplifying-ratios`,
    steps: [
      async (lab) => {
        await lab.tap('Divide by 5');
        await says(lab, '12 ÷ 5 is not a whole number');
        await play(lab, ['Divide by 2', 'Divide by 3'], '12 : 18 = 2 : 3');
        await play(lab, ['Divide by 5', 'Divide by 2'], '30 : 20 = 3 : 2');
        await play(lab, ['Divide by 2', 'Divide by 2'], '8 : 12 : 20 = 2 : 3 : 5');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-ratios-with-different-units`,
    steps: [
      async (lab) => {
        await lab.tap('All in km');
        await says(lab, '0.4 is a decimal');
        await play(lab, ['All in m'], '400 : 1000 = 2 : 5');
        await lab.tap('All in m');
        await says(lab, '0.45 is a decimal');
        await play(lab, ['All in cm'], '300 : 45 = 20 : 3');
        await lab.tap('All in minutes');
        await says(lab, '0.6 is a decimal');
        await play(lab, ['All in seconds'], '60 : 36 = 5 : 3');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0c-ratios-with-decimal-numbers`,
    steps: [
      async (lab) => {
        await lab.tap('Divide by 2');
        await says(lab, 'First make every number whole');
        await lab.tap('Multiply by 10');
        await lab.tap('Multiply by 10');
        await says(lab, 'whole already');
        await play(lab, ['Divide by 2', 'Divide by 3'], '6 : 24 = 1 : 4');
        await play(lab, ['Multiply by 10', 'Divide by 5'], '15 : 20 = 3 : 4');
        await play(lab, ['Multiply by 10', 'Multiply by 10', 'Divide by 2'], '2 : 15 : 50');
      },
      'work',
      'one',
    ],
  },
  {
    slug: `${S}2-0a-sharing-in-a-ratio`,
    steps: [
      async (lab) => {
        const round = 'One round more';
        await play(lab, [round, 'Start again', round, round, round, round], '24 ÷ 6 = 4');
        await play(lab, [round, round, round, round, round], '45 ÷ 9 = 5');
        const five = '5 rounds more';
        await play(lab, [five, five, five, round, round, round, round, round], '180 ÷ 9 = 20');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-sharing-in-the-same-ratio`,
    steps: [
      async (lab) => {
        await lab.tap('Equal shares');
        await says(lab, 'for the same dollar they get different money');
        await play(lab, ['Ratio 20 : 30'], '2 dollars for every dollar');
        await lab.tap('Equal shares');
        await says(lab, 'for the same hour they get different money');
        await play(lab, ['Ratio 5 : 3 : 4'], '100, 60 and 80');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-ratio-and-direct-proportion`,
    steps: [
      async (lab) => {
        const more = 'One group more';
        await play(lab, [more, more, more], '8 blue and 12 gold');
        await play(lab, [more, more, more, more, more, 'One group less'], 'there is only 35');
        await play(lab, [more, more], '3 groups of 6 are 18');
      },
      'frac',
    ],
  },
  {
    slug: `${S}3-0b-comparing-proportions`,
    steps: [
      async (lab) => {
        const a = 'Mix A: one time more';
        const b = 'Mix B: one time more';
        await play(lab, [a, a, b], 'B has more blue than A');
        await play(lab, [a, a, a, a, a, a, a, b, b, b, b], 'A has 16 blue and B has 15');
        await play(lab, [a], '3 : 4 = 6 : 8');
      },
      'shade',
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
