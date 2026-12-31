// The lesson labs of Learner 9, chapter 3 (Decimals, percentages and rounding), played by touch: the
// place table, bars and number line each lab is built round, then every question with its usual mistakes.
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
const S = 'y8-3-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const [LEFT, RIGHT] = ['Digits to the left', 'Digits to the right'];
const [NEG, POS] = ['Negative', 'Positive'];
const [LOW, HIGH] = ['This is the lower bound', 'This is the upper bound'];
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-powers-of-10`,
    steps: [
      async (lab) => {
        await lab.tap('× 100');
        await says(lab, 'Count the zeros: the index is 3');
        await play(lab, ['× 1000', ...times(LEFT, 3)], 'A 0 holds each empty place');
        await lab.tap('× 100');
        await says(lab, 'That makes it smaller');
        await play(lab, ['÷ 100', ...times(RIGHT, 2)], 'is a hundredth');
        await play(lab, ['÷ 10\u2009000', ...times(RIGHT, 4)], 'in the hundredths');
        await play(lab, ['× 1000', ...times(LEFT, 3)], 'exactly 70');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-estimating-with-decimals`,
    steps: [
      async (lab) => {
        await lab.tap('0 × 38');
        await says(lab, 'Keep the first digit that is not 0');
        await play(lab, ['0.2 × 40', '8'], 'close to 8');
        await play(lab, ['12 ÷ 0.2', '120 ÷ 2', '60'], 'The exact answer is 62');
        await play(lab, ['60 × 4 over 0.2', '240 over 0.2', '1200'], 'five times as much');
      },
      async (lab) => {
        const left = 'Point to the left';
        await play(lab, times(left, 2), '8.51 is close to 8');
        await play(lab, times(left, 4), 'close to 0.3');
        await play(lab, times(left, 3), '1.000 is 1');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-decimals-and-negative-numbers`,
    steps: [
      async (lab) => {
        await lab.tap(POS);
        await says(lab, 'The signs are different');
        await play(lab, [NEG, POS, NEG, POS], 'the same rule');
        await play(lab, [NEG, POS, POS, NEG], 'An odd number: negative');
      },
      async (lab) => {
        await lab.tap('−16 ÷ 4');
        await says(lab, 'Both numbers × 10');
        await play(lab, ['−160 ÷ 4', '−40'], 'more than 16, with a minus');
        await play(lab, ['0.3 × 0.07', '0.021'], 'three decimal places');
        await play(lab, ['960 ÷ (−12)', '−80'], 'Two decimal places');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-compound-percentages`,
    steps: [
      async (lab) => {
        await lab.tap('0.1');
        await says(lab, 'You keep the 100% too');
        await play(lab, ['1.1', '1.2'], '264, not 260');
        await lab.tap('1.25');
        await lab.tap('0.4');
        await says(lab, 'What is left?');
        await play(lab, ['0.6'], 'leaves 60%');
        await play(lab, ['1.2', '0.8'], 'taken from 600');
      },
      async (lab) => {
        await play(lab, times('One year more', 4), 'After 4 years');
        await play(lab, times('One year more', 5), 'After 5 years');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-upper-and-lower-bounds`,
    steps: [
      async (lab) => {
        for (const name of [...times('Smaller', 4), LOW]) await lab.tap(name);
        await says(lab, '76 rounds to 80');
        for (const name of [...times('Smaller', 2), LOW]) await lab.tap(name);
        await says(lab, '74 rounds to 70');
        for (const name of ['Greater', LOW, ...times('Greater', 5), HIGH]) await lab.tap(name);
        await says(lab, '85 rounds to 90');
        await play(lab, ['Smaller', HIGH], 'ten whole numbers');
        for (const name of [...times('Smaller', 5), LOW, ...times('Greater', 4), HIGH])
          await lab.tap(name);
        await says(lab, 'Numbers a little greater do too');
        await play(lab, ['Greater', HIGH], 'So we write < 12.5');
        await play(
          lab,
          [...times('Smaller', 5), LOW, ...times('Greater', 5), HIGH],
          'Half of 100 below',
        );
      },
      'work',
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
