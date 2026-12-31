// The lesson labs of Learner 8, chapter 2 (Expressions, formulae and equations), played by touch: the blocks
// each lab is built round, then every question with its usual mistakes.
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
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-writing-expressions`,
    steps: [
      async (lab) => {
        await lab.tap('× 6');
        await says(lab, '6 bags like this one');
        await play(lab, ['+ 6'], 'n + 6 counters');
        await lab.tap('4 −');
        await says(lab, 'starts with 4');
        await play(lab, ['− 4'], 'Start with the letter');
        await lab.tap('− 8');
        await says(lab, 'That comes later');
        await play(lab, ['× 3', '− 8'], 'no × sign');
        await play(lab, ['÷ 5', '+ 2'], 'written as a fraction');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-order-of-operations-in-expressions`,
    steps: [
      async (lab) => {
        await lab.tap('× 5');
        await says(lab, 'what happens first');
        await play(lab, ['+ 2', '× 5'], 'needs a bracket');
        await play(lab, ['× 5', '+ 2'], 'No bracket');
        await play(lab, ['− 4', '÷ 3'], 'works like a bracket');
        await play(lab, ['÷ 4', '+ 3', '× 8'], 'multiplies everything');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-substituting-into-formulae`,
    steps: [
      async (lab) => {
        await play(lab, times('x 1 more', 4), 'So x = 5');
        await play(lab, times('x 1 less', 5), 'goes to the left');
        await play(lab, ['x 1 more', ...times('x 1 less', 5)], 'never negative');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-writing-a-formula`,
    steps: [
      async (lab) => {
        await play(lab, [...times('1 hour more', 5)], 'C = 4h + 10');
        await play(lab, times('1 hour more', 2), 'C = 15h + 25');
        await play(lab, ['1 minute less', ...times('1 minute more', 5)], 'V = 6t + 8');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0c-changing-the-subject`,
    steps: [
      async (lab) => {
        await lab.tap('− 8');
        await says(lab, 'x − 16');
        await play(lab, ['+ 8'], 'The opposite of − 8');
        await play(lab, ['÷ k'], 'is ÷ k');
        await lab.tap('÷ 2');
        await says(lab, 'came last');
        await play(lab, ['− t', '÷ 2'], 'both stand on the fraction line');
        await play(lab, ['+ 3', '× r'], 'needs a bracket');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-expanding-a-bracket`,
    steps: [
      async (lab) => {
        await lab.tap('x + 3');
        await says(lab, '3 times x');
        await play(lab, ['3x', '+ 15'], 'two products');
        await lab.tap('8y');
        await lab.tap('+ 28');
        await says(lab, 'is negative');
        await play(lab, ['− 28'], 'The sign stays');
        await play(lab, ['a²', '+ 6a'], 'not alike');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-expanding-and-simplifying`,
    steps: [
      async (lab) => {
        await lab.tap('Term 3x');
        await lab.tap('Term + 6');
        await says(lab, 'are not alike');
        await play(lab, ['Term 3x', 'Term + 2x', 'Term + 6', 'Term + 10'], '5x + 16');
        await play(lab, ['Term − 2a', 'Term 5a', 'Term + 15', 'Term − 12'], '3a + 3');
        await play(lab, ['Term b²', 'Term + 2b²', 'Term + 4b', 'Term − b'], '3b² + 3b');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-factorising`,
    steps: [
      async (lab) => {
        await lab.tap('6');
        await says(lab, '6 does not divide 15');
        await play(lab, ['3', '2x', '+ 5'], '3 × 5 = 15');
        await lab.tap('2');
        await says(lab, 'there is a bigger one');
        await play(lab, ['4', '3y', '− 5'], 'that can go on');
        await play(lab, ['2a', '2a', '+ 5'], 'both go outside');
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0a-solving-equations`,
    steps: [
      async (lab) => {
        await lab.tap('÷ 4');
        await says(lab, 'came last');
        await lab.tap('+ 3');
        await says(lab, '4x + 6 = 26');
        await lab.tap('− 3');
        await lab.tap('− 4');
        await says(lab, 'no number to add');
        await play(lab, ['÷ 4'], '4 × 5 + 3 = 23');
        await play(lab, ['+ 4', '÷ 5'], 'fills the hole');
        await lab.tap('− 3');
        await lab.tap('÷ 2');
        await says(lab, 'was divided');
        await play(lab, ['× 2'], 'x = 10');
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0b-equations-with-brackets`,
    steps: [
      async (lab) => {
        await lab.tap('− 4');
        await says(lab, 'Undo that first');
        await play(lab, ['÷ 3', '− 4'], 'this way is short');
        await lab.tap('3x + 4');
        await says(lab, 'multiplies the 4 too');
        await play(lab, ['3x + 12', '− 12', '÷ 3'], 'the same answer');
        await play(lab, ['4x − 8', '+ 8', '÷ 4'], '= 22');
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0c-writing-equations`,
    steps: [
      async (lab) => {
        const sides = (n: number) => Array.from({ length: n }, (_, i) => `Add side ${i + 1}`);
        await play(lab, sides(4), '4x + 12 = 36');
        await play(lab, sides(4), 'x = 6');
        await play(lab, sides(3).reverse(), 'a = 5');
      },
      'work',
    ],
  },
  {
    slug: `${S}6-0a-inequalities-on-a-number-line`,
    steps: [
      async (lab) => {
        const [left, right] = ['Circle to the left', 'Circle to the right'];
        const [fill, empty, turn] = ['Fill the circle', 'Empty the circle', 'Turn the arrow'];
        await play(lab, [right, right, empty], 'not greater than 3');
        await play(lab, [turn, right, right, fill], '5 is in');
        await play(lab, [left, left, fill, turn], 'greater than −4');
        await play(lab, [right, right, empty, turn], 'the letter is the smaller one');
      },
      'read',
    ],
  },
  {
    slug: `${S}6-0b-two-sided-inequalities`,
    steps: [
      async (lab) => {
        await lab.tap('2');
        await says(lab, 'the circle there is open');
        await lab.tap('8');
        await says(lab, '8 does not fit');
        await play(lab, ['3', '4', '5', '6'], 'the 6 is in');
        await play(lab, ['−3', '−2', '−1', '0', '1'], 'Zero is an integer');
        await lab.tap('−3');
        await says(lab, '−3 does not fit');
        await play(lab, ['−2', '−1', '0', '1', '2', '3'], 'lie inside');
      },
      'read',
    ],
  },
  {
    slug: `${S}6-0c-joining-inequalities`,
    steps: [
      async (lab) => {
        await lab.tap('9');
        await says(lab, '9 does not fit x ≤ 7');
        await play(lab, ['3', '4', '5', '6', '7'], '2 < x ≤ 7');
        await play(lab, ['−4', '−3', '−2', '−1', '0', '1', '2'], '−4 ≤ y < 3');
        await play(lab, ['5', '6', '7', '8', '9'], 'n ≥ 5 says it all');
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
