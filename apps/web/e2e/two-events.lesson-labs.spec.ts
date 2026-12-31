// The lesson labs of Learner 9, chapter 12 (Probability), played by touch: the pairs of events, trees and
// experiments each lab is built round, then every question with its usual mistakes.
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
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-mutually-exclusive-events`,
    steps: [
      async (lab) => {
        await lab.tap('7');
        await says(lab, '7 is not in A and not in B');
        for (const name of ['4', '8', '12', '5', '10']) await lab.tap(name);
        await lab.tap('Yes');
        await says(lab, 'No number is in A and in B');
        await play(lab, ['No, never'], '3 + 2 = 5');
        for (const name of ['2', '4', '6', '8', '10', '12', '3', '9']) await lab.tap(name);
        await lab.tap('No, never');
        await says(lab, '6 and 12 are in both');
        await play(lab, ['Yes'], 'twice');
        await play(lab, ['1', '2', '3', '9', '10', '11', '12', 'No, never'], '3 + 4 = 7');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-independent-events`,
    steps: [
      async (lab) => {
        await lab.tap('Now only: white');
        await lab.tap('Yes');
        await says(lab, 'are equal');
        await play(lab, ['No'], 'The colour does not help');
        await lab.tap('Now only: even');
        await lab.tap('No');
        await says(lab, 'is 0.2');
        await play(lab, ['Yes'], 'not independent');
        await play(lab, ['Now only: even', 'No'], 'You must always count');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-tree-diagrams`,
    steps: [
      async (lab) => {
        await lab.tap('on time, late');
        await says(lab, 'one train is on time');
        await play(lab, ['late, late'], '0.06');
        await lab.tap('late, late');
        await says(lab, 'not both and not none');
        await lab.tap('late, on time');
        await says(lab, 'another path');
        await play(lab, ['on time, late'], '0.38');
        await lab.tap('lose, lose');
        await says(lab, 'no win');
        await play(lab, ['win, win', 'win, lose', 'lose, win'], '1 − 0.2 = 0.8');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-chance-experiments`,
    steps: [
      async (lab) => {
        for (const name of [...times('10 flips more', 5), ...times('100 flips more', 10)])
          await lab.tap(name);
        await lab.tap('0.7');
        await says(lab, 'only at the start');
        await play(lab, ['0.5'], 'close to 0.5');
        for (const name of times('100 spins more', 10)) await lab.tap(name);
        await lab.tap('5');
        await says(lab, 'would be 0.5');
        await play(lab, ['7'], '7 parts');
        for (const name of times('100 rolls more', 10)) await lab.tap(name);
        await lab.tap('One dice is unfair');
        await says(lab, 'about 0.17');
        await play(lab, ['They get nearer'], 'both are near 0.17');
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
