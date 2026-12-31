// The lesson labs of Learner 9, chapter 9 (Sequences and functions), played by touch: the differences, rules
// and machines each lab is built round, then every question with its usual mistakes.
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
const S = 'y8-9-';
const LESS = 'Number before n smaller';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-linear-and-non-linear-sequences`,
    steps: [
      async (lab) => {
        await lab.tap('+ 6');
        await says(lab, '7 + 6 is 13, not 10');
        await lab.tap('+ 3');
        await lab.tap('+ 3');
        await lab.tap('+ 3');
        await lab.tap('Non-linear');
        await says(lab, 'All the differences are the same');
        await play(lab, ['Linear'], '+ 3 every time');
        await play(lab, ['+ 2', '+ 3', '+ 4', 'Non-linear'], '2, 3 and 4');
        await lab.tap('+ 2.5');
        await says(lab, 'is 22.5, not 17.5');
        await play(lab, [...times('− 2.5', 3), 'Linear'], 'can go down');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-sequences-with-squares`,
    steps: [
      async (lab) => {
        await lab.tap('− 5');
        await says(lab, 'first square');
        await play(lab, ['square', '− 5', 'square', '− 5'], '3, 4, 11');
        await lab.tap('square');
        await says(lab, 'first subtract 5');
        await play(lab, ['− 5', 'square', '− 5', 'square'], '3, 4, 1');
        await lab.tap('÷ 2');
        await says(lab, 'undo the last step first');
        await play(lab, ['− 4', '÷ 2', '− 4', '÷ 2'], 'Backwards');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-sequences-that-go-down`,
    steps: [
      async (lab) => {
        await play(
          lab,
          [...times(LESS, 4), ...times('Number to add bigger', 3)],
          'the term before the first',
        );
        await play(lab, [...times(LESS, 2), ...times('Number to add bigger', 2)], '9 − 0.5n');
        await play(lab, [...times(LESS, 2), ...times('Number to add bigger', 3)], '6 − 4n');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-second-differences`,
    steps: [
      async (lab) => {
        await lab.tap('+ 5');
        await says(lab, '5 + 5 is 10, not 8');
        for (const name of ['+ 3', '+ 5', '+ 7', '+ 2', '+ 2']) await lab.tap(name);
        await lab.tap('Linear');
        await says(lab, 'The first differences change');
        await play(lab, ['Quadratic'], '2 and 2');
        for (const name of ['+ 2', '+ 4', '+ 8', '+ 2', '+ 4']) await lab.tap(name);
        await lab.tap('Quadratic');
        await says(lab, 'They change too');
        await play(lab, ['Neither'], 'Both rows change');
        await play(lab, ['− 1', '− 2', '− 3', '− 1', '− 1', 'Quadratic'], '−1 and −1');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0c-other-nth-terms`,
    steps: [
      async (lab) => {
        await play(lab, ['Power of n bigger', ...times('Number to add bigger', 3)], 'n² + 6');
        await play(lab, ['Power of n bigger', ...times('Number to add bigger', 3)], 'n³ + 2');
        await play(lab, ['Power of n smaller', ...times('Number to add smaller', 3)], 'n² − 5');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-functions-with-indices`,
    steps: [
      async (lab) => {
        await lab.tap('4');
        await says(lab, '4 gives 16, not 9');
        await lab.tap('3');
        await says(lab, 'the other input');
        await play(lab, ['−3'], '(−3)² = 9');
        await lab.tap('−1');
        await says(lab, '−1 gives 0, not 4');
        await play(lab, ['1', '−3'], 'Not 1 and −1');
        await lab.tap('2');
        await says(lab, '2 gives 8, not −8');
        await play(lab, ['−2'], 'one input');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-a-function-as-an-equation`,
    steps: [
      async (lab) => {
        await lab.tap('+ 3');
        await says(lab, 'That comes later');
        await play(lab, ['square', '+ 3'], 'Only x is squared');
        await lab.tap('× 2');
        await says(lab, 'means square');
        await play(lab, ['+ 3', 'square'], 'The bracket comes first');
        await play(lab, ['cube', '÷ 2'], 'The 2 is not cubed');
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
