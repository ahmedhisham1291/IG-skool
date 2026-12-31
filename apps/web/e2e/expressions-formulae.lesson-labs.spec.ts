// The lesson labs of Learner 9, chapter 2 (Expressions and formulae), played by touch: the
// machines, grids and bars each lab is built round, then every question with its usual mistakes.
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
const S = 'y8-2-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
/** Two like terms: the first button of each name, or the second one of the same name. */
const pair = async (lab: PlainLab, a: string, b: string) => {
  const term = (name: string) =>
    lab.page.getByRole('button', { name: `Term ${name}`, exact: true });
  await term(a).first().tap();
  await term(b).last().tap();
};
const X2 = 'x to the power 2';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-substituting-into-expressions`,
    steps: [
      async (lab) => {
        await lab.tap('17 × (−2)');
        await says(lab, '× comes before −');
        await play(lab, ['20 − (−6)', '20 + 6', '26'], 'becomes + 6');
        await play(lab, ['2 × 9 − 8', '18 − 8', '10'], 'First the powers');
        await play(lab, ['3 × (4 − (−10))', '3 × 14', '42'], 'Inside the brackets first');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-expressions-with-powers-and-several`,
    steps: [
      async (lab) => {
        await lab.tap('÷ 2');
        await says(lab, 'That comes later');
        await play(lab, ['square', '÷ 2'], 'not 2n');
        await play(lab, ['× 4', 'square'], 'all of 4n is squared');
        await play(lab, ['root', '+ 5'], 'under the root');
        await play(lab, ['+ 2', 'cube'], 'only the 2');
      },
      async (lab) => {
        await pair(lab, X2, '+ 3x');
        await says(lab, 'not alike');
        await pair(lab, X2, `+ ${X2}`);
        await pair(lab, '+ 3x', '+ 3x');
        await pair(lab, '+ 4', '+ 4');
        await play(lab, [], 'three terms stay');
        await pair(lab, '2a to the power 2', '+ a to the power 2');
        await pair(lab, '− 3b', '+ 5b');
        await play(lab, [], '= 2b');
        await pair(lab, '4ab', '− ab');
        await pair(lab, '+ 2a', '− 5a');
        await play(lab, [], 'It is not like a');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-index-laws-in-algebra`,
    steps: [
      async (lab) => {
        await lab.tap('x to the power 8');
        await says(lab, 'Count the letters');
        await play(lab, ['x to the power 6'], 'add the indices');
        await play(lab, ['6x to the power 5'], 'Letters: 1 + 4');
        await play(lab, ['x to the power 6'], 'multiply the indices');
        await play(lab, ['4x to the power 6'], 'The 2 is squared too');
      },
      async (lab) => {
        const cancel = 'Cancel a pair';
        await play(lab, [...times(cancel, 2), 'x to the power 3'], '5 − 2 = 3');
        await play(lab, [...times(cancel, 3), 'y to the power −4'], '3 − 7 = −4');
        await play(lab, [cancel, 'w to the power 3'], '4 − 1 = 3');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-expanding-two-brackets`,
    steps: [
      async (lab) => {
        await lab.tap('2x');
        await says(lab, '2x is x + x');
        await play(lab, [X2, '3x', '4x', '12', `${X2} + 7x + 12`], 'Two like terms');
        for (const name of [X2, '6x', '2x']) await lab.tap(name);
        await says(lab, 'Look at the sign');
        for (const name of ['−2x', '12']) await lab.tap(name);
        await says(lab, 'Positive × negative');
        await play(lab, ['−12', `${X2} + 4x − 12`], '= 4x');
        await play(
          lab,
          ['y to the power 2', 'y', '−5y', '−5', 'y to the power 2 − 4y − 5'],
          '= −4y',
        );
        await play(lab, [X2, '−4x', '−3x', '12', `${X2} − 7x + 12`], 'the last term is +12');
      },
      async (lab) => {
        await play(lab, [X2, '5x', '5x', '25', `${X2} + 10x + 25`], 'A perfect square');
        await play(lab, [X2, '−3x', '−3x', '9', `${X2} − 6x + 9`], 'The middle is negative');
        for (const name of [X2, '6x', '−6x', '−36', `${X2} + 12x − 36`]) await lab.tap(name);
        await says(lab, 'Add the two middle terms again');
        await play(lab, [`${X2} − 36`], 'make 0');
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0a-algebraic-fractions`,
    steps: [
      async (lab) => {
        const more = 'One part more';
        await says(lab, '2 parts do not fit the bar with 3 below');
        await play(lab, times(more, 4), 'make 5 parts');
        await play(lab, times(more, 6), 'is the same as');
        await play(lab, times(more, 10), '12 is smaller');
      },
      async (lab) => {
        await lab.tap('2x + 9');
        await says(lab, 'divides both terms');
        await play(lab, ['3(2x + 3) over 3', '2x + 3'], '9 ÷ 3');
        await play(lab, ['4(3x − 2) over 6', '2(3x − 2) over 3'], 'You may also write');
        await play(lab, ['5(3 − 2x) over 5', '3 − 2x'], 'make 1');
      },
      'work',
    ],
  },
  {
    slug: `${S}6-0a-deriving-formulae`,
    steps: [
      async (lab) => {
        await play(lab, times('1 hour more', 4), 'P = 10h + 20');
        await play(lab, times('1 km more', 3), 'C = 3k + 6');
      },
      async (lab) => {
        await lab.tap('5 minutes: 5 × 60 seconds');
        await lab.tap('M minutes: M = 60S');
        await says(lab, '60 minutes in each second');
        await play(lab, ['M minutes: S = 60M'], 'S is the subject');
        await play(lab, ['3 weeks and 2 days: 3 × 7 + 2', 'T = 7w + d'], '42 + 3 = 45');
        await play(lab, ['Adam: x + 4', 'T = 2x + 4'], '10 + 14 = 24');
      },
      'work',
    ],
  },
  {
    slug: `${S}6-0b-rearranging-formulae`,
    steps: [
      async (lab) => {
        await lab.tap('÷ 3');
        await says(lab, 'Undo it first');
        await play(lab, ['− 2', '÷ 3'], 'is divided by 3');
        await play(lab, ['× 4', '− 6'], 'First × 4');
        await play(lab, ['− u', '÷ a'], 'Letters are numbers too');
        await play(lab, ['− 5z', '√'], 'The root goes over all');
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
