// The lesson labs of Learner 8, chapter 13 (Probability), played by touch: the bar, the grid,
// the tree and the throws, then every question with its usual mistakes.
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
const S = 'y8-13-';
const many = (name: string, n: number) => Array.from({ length: n }, () => name);
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-complementary-events`,
    steps: [
      async (lab) => {
        await play(lab, many('More', 6), '1 − 0.35 = 0.65');
        await play(lab, [...many('More', 3), 'Less'], '100% − 85% = 15%');
        await play(lab, many('More', 2), 'P(not 6)');
      },
      'three',
    ],
  },
  {
    slug: `${S}1-0b-equally-likely-outcomes`,
    steps: [
      async (lab) => {
        await lab.tap('1 and 1: 2');
        await says(lab, 'This total is not 5');
        await play(lab, ['1 and 4: 5', '2 and 3: 5', '3 and 2: 5'], '3 of 12 cells');
        await lab.tap('Y and Y: YY');
        await says(lab, 'There is no R');
        await play(
          lab,
          ['R and R: RR', 'R and Y: RY', 'R and G: RG', 'Y and R: YR', 'G and R: GR'],
          'one or two',
        );
        await play(lab, ['1 and 4: 4', '2 and 2: 4', '4 and 1: 4'], 'not equally likely');
      },
      'count',
    ],
  },
  {
    slug: `${S}1-0c-lists-and-tree-diagrams`,
    steps: [
      async (lab) => {
        await lab.tap('HH');
        await says(lab, 'exactly one');
        await play(lab, ['HT', 'TH'], 'two outcomes');
        await play(lab, ['HHT', 'HTH', 'THH'], 'doubles the outcomes');
        await lab.tap('285');
        await says(lab, 'must be even');
        await play(lab, ['258', '528', '582', '852'], '3 × 2 × 1 = 6');
      },
      'list',
    ],
  },
  {
    slug: `${S}2-0a-experimental-probability`,
    steps: [
      async (lab) => {
        await play(
          lab,
          ['10 throws more', '10 throws more', ...many('100 throws more', 10)],
          'very near',
        );
        await play(lab, many('100 spins more', 10), 'probably biased');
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
