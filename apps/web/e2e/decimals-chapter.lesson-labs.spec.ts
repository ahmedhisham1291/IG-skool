// The lesson labs of Learner 8, chapter 4 (Decimals), played by touch: the numbers, points and bars each lab is
// built round, then every question with its usual mistakes.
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
const S = 'y8-4-';
const LEFT = 'Point to the left';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-ordering-decimals`,
    steps: [
      async (lab) => {
        await lab.tap('6.41');
        await says(lab, 'One of the others is smaller');
        await play(lab, ['6.09', '6.18', '6.32', '6.41'], 'tenths decide');
        await lab.tap('3.7');
        await says(lab, 'Compare the tenths first');
        await play(lab, ['3.07', '3.65', '3.7', '3.705'], '3.7 is 3.700');
        await lab.tap('−2.05');
        await says(lab, 'further to the left');
        await play(lab, ['−2.9', '−2.75', '−2.4', '−2.05'], 'furthest to the left');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-multiplying-decimals`,
    steps: [
      async (lab) => {
        await play(lab, times(LEFT, 2), '0.28');
        await play(lab, [LEFT, 'Point to the right', ...times(LEFT, 2)], '68.48 fits');
        await play(lab, times(LEFT, 3), 'drop the last zero');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-using-a-known-product`,
    steps: [
      async (lab) => {
        await play(lab, times(LEFT, 2), '11.61 fits');
        await play(lab, times(LEFT, 3), '1.161');
        await play(lab, times(LEFT, 5), '0.01161');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-dividing-by-a-decimal`,
    steps: [
      async (lab) => {
        await lab.tap('Only the second times 10');
        await says(lab, 'Fewer pieces fit in');
        await play(lab, ['Both times 10'], '15 ÷ 3 = 5');
        await play(lab, times('Both times 10', 2), '48 ÷ 6 = 8');
        await play(lab, ['Both times 10'], '60 ÷ 5 = 12');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-bigger-or-smaller-after-dividing`,
    steps: [
      async (lab) => {
        await play(lab, times('Divide by less', 2), 'changes nothing');
        await play(lab, times('Divide by less', 3), '12 ÷ 0.5 = 24');
        await play(lab, times('Divide by more', 3), 'more than 1');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-making-decimal-calculations-easier`,
    steps: [
      async (lab) => {
        await lab.tap('2.5');
        await lab.tap('7.3');
        await says(lab, 'is right, but still hard');
        await play(lab, ['4', '2.5'], '2.5 × 4 = 10');
        await play(lab, ['8', '2.5'], '2 × 13 = 26');
        await play(lab, ['0.2', '0.5'], '÷ 10');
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
