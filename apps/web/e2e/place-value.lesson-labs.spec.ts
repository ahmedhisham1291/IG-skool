// The lesson labs of Learner 8, chapter 3 (Place value and rounding), played by touch: the digits
// and bars each lab is built round, then every question with its usual mistakes.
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
const [LEFT, RIGHT] = ['Digits to the left', 'Digits to the right'];
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-multiplying-by-0-1-and-0-01`,
    steps: [
      async (lab) => {
        await lab.tap('× 10');
        await says(lab, 'so it gets smaller');
        await lab.tap('÷ 100');
        await says(lab, 'a tenth, not a hundredth');
        await play(lab, ['÷ 10', RIGHT], 'to the right: 4.7');
        await play(lab, ['÷ 100', RIGHT, LEFT, RIGHT, RIGHT], '0.058');
        await play(lab, ['÷ 100', RIGHT, RIGHT], '30.60 is 30.6');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-dividing-by-0-1-and-0-01`,
    steps: [
      async (lab) => {
        await lab.tap('Only the second times 10');
        await says(lab, 'Fewer pieces fit in');
        await play(lab, ['Both times 10'], '12 pieces');
        await play(lab, ['Both times 10'], '7 pieces');
        await play(lab, ['Both times 10', 'Both times 10'], 'the same as × 100');
      },
      async (lab) => {
        await lab.tap('÷ 10');
        await says(lab, 'the number gets bigger');
        await play(lab, ['× 10', LEFT], 'to the left: 64');
        await play(lab, ['× 100', LEFT, LEFT], '325');
        await play(lab, ['× 100', LEFT, LEFT], '50, not 5');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-significant-figures`,
    steps: [
      async (lab) => {
        await lab.tap('Digit 2: 3');
        await says(lab, 'further to the left');
        await lab.tap('Digit 1: 6');
        await lab.tap('Digit 3: 7');
        await says(lab, 'Only the next digit');
        await lab.tap('Digit 2: 3');
        await lab.tap('7000');
        await says(lab, 'the 6 stays');
        await play(lab, ['6000'], 'hold the places');
        await lab.tap('Digit 1: 0');
        await says(lab, 'does not count');
        await play(lab, ['Digit 3: 5', 'Digit 6: 2', '0.0507'], 'A 0 between them counts');
        await play(lab, ['Digit 1: 2', 'Digit 3: 6', '26 000'], '6 decides');
        await play(lab, ['Digit 2: 3', 'Digit 4: 6', '0.40'], 'it is the second figure');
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
