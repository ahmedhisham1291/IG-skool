// The lesson labs of Level 7, chapter 2 (Expressions, formulae and equations), played by
// touch: the machine, bars and number line each lab is built round, then every question with its usual mistakes.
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
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const [LEFT, RIGHT] = ['Circle to the left', 'Circle to the right'];
const WALKS: Walk[] = [
  {
    slug: 'y7-2-1-0a-writing-expressions',
    steps: [
      async (lab) => {
        await lab.tap('7 −');
        await says(lab, 'starts with 7');
        await play(lab, ['− 7'], 'n − 7 shells left');
        await lab.tap('+ 3');
        await says(lab, 'That comes later');
        await play(lab, ['× 8', '+ 3'], 'no × sign');
        await play(lab, ['÷ 9', '− 2'], 'written as a fraction');
        await lab.tap('× 4');
        await lab.tap('− 30');
        await says(lab, 'takes 30 away from 4m');
        await play(lab, ['30 −'], 'after the minus');
      },
      'work',
    ],
  },
  {
    slug: 'y7-2-2-0a-substituting-into-expressions',
    steps: [
      async (lab) => {
        await play(lab, times('x 1 more', 5), 'So x = 6');
        await play(lab, ['x 1 less', ...times('x 1 more', 4)], 'adds 2');
        await play(lab, times('x 1 less', 3), 'the value 0');
      },
      'work',
    ],
  },
  {
    slug: 'y7-2-2-0b-writing-and-using-formulae',
    steps: [
      async (lab) => {
        await play(lab, times('1 day more', 5), 'C = 3d + 4');
        await play(lab, times('1 hour more', 4), 'C = 5h + 12');
      },
      'work',
    ],
  },
  {
    slug: 'y7-2-3-0a-collecting-like-terms',
    steps: [
      async (lab) => {
        await lab.tap('Term 4a');
        await lab.tap('Term + 2b');
        await says(lab, 'are not alike');
        await play(lab, ['Term 4a', 'Term + 3a', 'Term + 2b', 'Term + 5b'], '7a + 7b');
        await play(lab, ['Term 9x', 'Term − 5x', 'Term + 4', 'Term + 6'], '4x + 10');
        await play(lab, ['Term 6t', 'Term − t', 'Term + 3w', 'Term + w'], 'not 1w');
      },
      'work',
    ],
  },
  {
    slug: 'y7-2-4-0a-expanding-brackets',
    steps: [
      async (lab) => {
        await lab.tap('11n');
        await says(lab, 'its own box');
        await play(lab, ['7n', '+ 28'], 'two products');
        await lab.tap('15c');
        await lab.tap('+ 40');
        await says(lab, 'is taken away');
        await play(lab, ['− 40'], '5 × 8 = 40');
        await play(lab, ['18', '− 12y'], 'The order stays');
      },
      'work',
    ],
  },
  {
    slug: 'y7-2-5-0a-solving-simple-equations',
    steps: [
      async (lab) => {
        await play(lab, ['− 9'], '7 + 9 = 16');
        await play(lab, ['÷ 6'], '6 × 9 = 54');
        await lab.tap('÷ 3');
        await says(lab, 'came last');
        await play(lab, ['− 5', '÷ 3'], '3 × 8 + 5 = 29');
      },
      'work',
    ],
  },
  {
    slug: 'y7-2-6-0a-inequalities',
    steps: [
      async (lab) => {
        await play(lab, ['Turn the arrow', RIGHT, RIGHT], 'stays open');
        await play(lab, ['Turn the arrow', RIGHT, RIGHT], 'on and on');
        await play(lab, ['Turn the arrow', LEFT, LEFT], 'goes to the right');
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
