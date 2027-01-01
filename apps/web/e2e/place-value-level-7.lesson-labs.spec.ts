// The lesson labs of Level 7, chapter 3 (Place value and rounding), played by touch: the place
// table and the digits each lab is built round, then every question with its usual mistakes.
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
const [LEFT, RIGHT] = ['Digits to the left', 'Digits to the right'];
const WALKS: Walk[] = [
  {
    slug: 'y7-3-1-0a-powers-of-10',
    steps: [
      async (lab) => {
        await lab.tap('× 1000');
        await says(lab, 'Count the zeros: the index is 4');
        await play(lab, ['× 10\u2009000', ...times(LEFT, 4)], 'fills each empty place');
        await lab.tap('× 1000');
        await says(lab, 'the sign here is ÷');
        await play(lab, ['÷ 1000', ...times(RIGHT, 3)], 'gets smaller');
        await play(lab, ['÷ 10\u2009000', ...times(RIGHT, 4)], 'Past the decimal point');
      },
      'work',
    ],
  },
  {
    slug: 'y7-3-2-0a-rounding-to-decimal-places',
    steps: [
      async (lab) => {
        await lab.tap('Digit 1: 8');
        await says(lab, 'in front of the decimal point');
        await lab.tap('Digit 2: 3');
        await says(lab, 'Count from the decimal point');
        await lab.tap('Digit 3: 4');
        await lab.tap('Digit 5: 2');
        await says(lab, 'Only the next digit decides');
        await lab.tap('Digit 2: 3');
        await says(lab, 'You keep that one');
        await lab.tap('Digit 4: 7');
        await lab.tap('8.34');
        await says(lab, 'so the 4 goes up');
        await play(lab, ['8.35'], 'go away');
        await play(lab, ['Digit 5: 3', 'Digit 6: 9', '14.284'], 'three digits after the point');
        await play(lab, ['Digit 3: 9', 'Digit 4: 6', '2.80'], '79 goes up to 80');
        await play(lab, ['Digit 3: 0', 'Digit 4: 4', '30.0'], 'Only the 4 decides');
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
