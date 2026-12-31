// The lesson labs of Learner 9, chapter 1 (Number and calculation), played by touch: the
// numbers, points and powers each lab is built round, then every question with its usual mistakes.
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
const S = 'y8-1-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const [INT, RAT, IRR] = ['Integer', 'Rational, not an integer', 'Irrational'];
const [LEFT, RIGHT] = ['Point to the left', 'Point to the right'];
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-rational-and-irrational-numbers`,
    steps: [
      async (lab) => {
        await lab.tap(IRR);
        await says(lab, 'so √49 = 7');
        await play(lab, [INT, IRR, RAT, INT], 'The other roots of integers are irrational');
        await play(lab, [INT, IRR, RAT, RAT], '∛9 is not √9');
        await play(lab, [INT, IRR, INT, IRR], 'One irrational part is enough');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-estimating-roots`,
    steps: [
      async (lab) => {
        await says(lab, '60 is greater than 36');
        await lab.tap('One more');
        await lab.tap('One more');
        await lab.tap('7');
        await says(lab, '60 is more than 56.25');
        await play(lab, ['8'], 'nearer to 8');
        await play(lab, [...times('One more', 3), '12'], 'nearer to 12');
        await play(lab, [...times('One less', 2), '4'], 'nearer to 4');
      },
      async (lab) => {
        await play(lab, [...times('One more', 2), '4'], 'nearer to 4');
        await play(lab, [...times('One more', 2), '7'], 'nearer to 7');
        await play(lab, [...times('One less', 2), '4'], 'nearer to 4');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-standard-form-for-large-numbers`,
    steps: [
      async (lab) => {
        for (const name of [LEFT, LEFT, RIGHT, ...times(LEFT, 5)]) await lab.tap(name);
        await lab.tap('10 to the power −6');
        await says(lab, 'This one is big');
        await play(lab, ['10 to the power 6'], 'moves 6 places');
        await play(lab, [...times(LEFT, 5), '10 to the power 5'], 'moves 5 places');
        await play(lab, [...times(LEFT, 10), '10 to the power 10'], '72 billion');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-standard-form-for-small-numbers`,
    steps: [
      async (lab) => {
        for (const name of times(RIGHT, 4)) await lab.tap(name);
        await lab.tap('10 to the power 4');
        await says(lab, 'less than 1');
        await play(lab, ['10 to the power −4'], 'moves 4 places to the right');
        await play(lab, [...times(RIGHT, 2), '10 to the power −2'], '2 places');
        await play(lab, [...times(RIGHT, 7), '10 to the power −7'], '7 places');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-negative-indices`,
    steps: [
      async (lab) => {
        await lab.tap('2');
        await says(lab, 'only once');
        for (const name of ['4', '2']) await lab.tap(name);
        await lab.tap('0');
        await says(lab, 'is not 0');
        for (const name of ['1', '1 over 2']) await lab.tap(name);
        await lab.tap('−4');
        await says(lab, 'stays positive');
        await play(lab, ['1 over 4', '1 over 8'], 'not a negative number');
        await play(lab, ['5', '1', '1 over 5', '1 over 25'], '25 is 5');
        await play(lab, ['10', '1', '1 over 10', '1 over 100', '1 over 1000'], '0.001');
      },
      async (lab) => {
        const pair = 'Cancel a pair';
        await lab.tap(pair);
        await lab.tap(pair);
        await lab.tap('2 to the power −3');
        await says(lab, 'stands on top');
        await play(lab, ['2 to the power 3'], '5 + (−2) = 3');
        await play(lab, [pair, pair, '3 to the power −3'], '2 − 5 = −3');
        await play(lab, ['5 to the power −3'], 'Nothing cancels');
        await play(lab, ['4 to the power 3'], '1 − (−2) = 3');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-index-laws`,
    steps: [
      async (lab) => {
        await lab.tap('−4');
        await says(lab, 'Negative × negative is positive');
        await play(lab, ['4', '−8', '16', '−32', '64'], 'Even index: positive');
        await play(lab, ['1', '−1', '1', '−1', '1'], 'Only 1 and −1');
        await play(lab, ['9', '−27', '81', '−243'], '= −243');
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
