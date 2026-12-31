// The lesson labs of Learner 9, chapter 4 (Equations and inequalities), played by touch: the
// bars, graphs and number lines each lab is built round, then every question with its usual mistakes.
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
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
/** Taps the numbers under a number line; the buttons of the tasks have numbers too. */
const fit = async (lab: PlainLab, numbers: string[], end: string) => {
  for (const n of numbers)
    await lab.page.locator('.board').getByRole('button', { name: n, exact: true }).tap();
  await says(lab, end);
  await next(lab);
};
const [LEFT, RIGHT] = ['Circle to the left', 'Circle to the right'];
const [FILL, TURN] = ['Fill the circle', 'Turn the arrow'];
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-the-unknown-on-both-sides`,
    steps: [
      async (lab) => {
        await lab.tap('Divide both sides by 2');
        await says(lab, 'First get x on one side');
        await lab.tap('Take 10 from both sides');
        await says(lab, 'One side has only 2');
        const last = 'Divide both sides by 2';
        await play(lab, ['Take x from both sides', 'Take 2 from both sides', last], 'so x = 4');
        await lab.tap('Take 5x from both sides');
        await says(lab, 'One side has only 2x');
        await play(
          lab,
          ['Take 3 from both sides', 'Take 2x from both sides', 'Divide both sides by 3'],
          'may stand on the right',
        );
        await play(
          lab,
          ['Take 2x from both sides', 'Take 1 from both sides', last],
          'can be a decimal',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-equations-with-fractions`,
    steps: [
      async (lab) => {
        await play(lab, times('c 1 more', 6), '36 ÷ 9 = 4');
        await play(lab, times('y 1 more', 4), 'y = 5');
        await play(lab, times('n 1 more', 6), 'n = 10');
      },
      async (lab) => {
        await lab.tap('Divide both sides by 6');
        await says(lab, 'still below the line');
        await play(lab, ['Multiply both sides by c', 'Divide both sides by 6'], '48 ÷ 8 = 6');
        await play(lab, ['Multiply both sides by 3', 'Take 6 from both sides'], 'like a bracket');
        await play(
          lab,
          ['Take 1 from both sides', 'Multiply both sides by 4', 'Divide both sides by 3'],
          '6 + 1 = 7',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-simultaneous-equations`,
    steps: [
      async (lab) => {
        await lab.tap('It is here');
        await says(lab, 'two different numbers');
        await play(lab, [...times('On along the graph', 3), 'It is here'], 'cross at (3, 7)');
        await play(lab, [...times('On along the graph', 2), 'It is here'], 'x = 2 and y = 6');
      },
      async (lab) => {
        await lab.tap('Subtract the equations');
        await says(lab, 'Both letters are still there');
        await play(lab, ['Add the equations', 'x = 7', 'y = 3'], 'go away when you add');
        await play(lab, ['Subtract the equations', 'y = 4', 'x = 3'], 'when you subtract');
        await lab.tap('Subtract: y = 9');
        await says(lab, 'is 2y + y');
        await play(lab, ['Subtract: 3y = 9', 'y = 3', 'x = 6'], '18 − 3 = 15');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-solving-inequalities`,
    steps: [
      async (lab) => {
        await play(lab, [...times(RIGHT, 2), FILL], '4 fits too');
        await play(lab, [...times(LEFT, 2), TURN], '3 does not fit');
        await play(lab, [...times(LEFT, 3), FILL], 'so x ≤ −3');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-multiplying-by-a-negative`,
    steps: [
      async (lab) => {
        await lab.tap('5 > 8');
        await says(lab, 'stands further left');
        await play(lab, ['5 < 8', '−2 < 1', '2 > −1'], 'Times −1: it turns');
        await play(lab, ['−4 < 6', '2 > −3', '1 > −4'], 'turned the sign');
        await play(lab, ['3 > −2', '−9 < 6', '−8 < 7'], 'the only case');
      },
      async (lab) => {
        await play(lab, [...times(LEFT, 4), TURN], 'the sign turns');
        await play(lab, [...times(RIGHT, 2), FILL, TURN], 'so x ≤ 2');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0c-solving-two-sided-inequalities`,
    steps: [
      async (lab) => {
        await lab.tap('Take 1 from the middle only');
        await says(lab, 'do not belong together');
        await play(lab, ['Take 1 from all three parts'], '8 + 1 = 9');
        await play(lab, ['Divide all three parts by 2'], 'both signs stay');
        await play(lab, ['Add 5 to all three parts', 'Divide all three parts by 3'], '21 − 5');
      },
      async (lab) => {
        await fit(lab, ['−2', '−1', '0', '1', '2'], 'The −3 is not in');
        await fit(lab, ['−2', '−1', '0', '1', '2', '3'], 'The 4 is not in');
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
