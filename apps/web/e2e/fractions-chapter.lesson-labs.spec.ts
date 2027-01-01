// The lesson labs of Level 8, chapter 7 (Fractions), played by touch: the
// divisions, bars and sums each lab is built round, then every question with its usual mistakes.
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
const S = 'y8-7-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const [DIGIT, ENDS, REPEATS] = ['Next digit', 'It ends here', 'It repeats from here'];
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-fractions-to-decimals`,
    steps: [
      async (lab) => {
        await lab.tap(ENDS);
        await says(lab, 'The remainder is 9, not 0');
        await play(lab, [...times(DIGIT, 2), ENDS], '0.36');
        await play(lab, [...times(DIGIT, 4), ENDS], '0.1875');
        await play(lab, [...times(DIGIT, 3), ENDS], '0.325');
      },
      async (lab) => {
        for (const name of [...times('Next line: Divide', 4), ...times('Next line: Make 100', 3)])
          await lab.tap(name);
        await lab.tap('Easier: Divide');
        await says(lab, 'one multiplication is enough');
        await play(lab, ['Easier: Make 100'], 'go into 100');
        await play(
          lab,
          [
            ...times('Next line: Divide', 2),
            ...times('Next line: Make 10 000', 5),
            'Easier: Divide',
          ],
          'quickly, divide',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-recurring-decimals`,
    steps: [
      async (lab) => {
        await play(lab, ['Place 1, digit 4'], 'only one dot');
        await play(lab, ['Place 1, digit 8', 'Place 2, digit 1'], 'The block is 81');
        await lab.tap('Place 1, digit 5');
        await says(lab, 'comes only once');
        await play(lab, ['Place 2, digit 3'], 'The 5 comes once');
        await lab.tap('Place 1, digit 3');
        await lab.tap('Place 2, digit 7');
        await says(lab, 'The block is longer');
        await play(lab, ['Place 3, digit 0'], 'repeats too');
      },
      async (lab) => {
        await play(lab, [...times(DIGIT, 2), REPEATS], '63 repeats');
        await play(lab, [...times(DIGIT, 2), REPEATS], 'only the 3 repeats');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-ordering-fractions`,
    steps: [
      async (lab) => {
        await lab.tap('2 over 3');
        await says(lab, 'There is a smaller one');
        await play(lab, ['7 over 12', '2 over 3', '3 over 4', '5 over 6'], '7, 8, 9, 10');
        await play(lab, ['−7 over 10', '−3 over 5', '−1 over 2', '−2 over 5'], 'furthest from 0');
        await play(
          lab,
          ['−5 over 6', '−3 over 4', '1 over 4', '1 over 3'],
          'then the positive ones',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-subtracting-mixed-numbers`,
    steps: [
      async (lab) => {
        const open = 'Open one whole';
        await lab.tap(open);
        await says(lab, 'enough parts already');
        await play(lab, ['Take away the parts: 3', 'Take away the wholes: 1'], '28 is 14');
        await lab.tap('Take away the parts: 3');
        await says(lab, 'only 1 part.');
        await play(lab, [open, 'Take away the parts: 3', 'Take away the wholes: 1'], '3 fifths');
        await play(lab, ['Take away the wholes: 2', open, 'Take away the parts: 6'], '3 sevenths');
        await play(lab, [open, 'Take away the parts: 5', 'Take away the wholes: 1'], '3 = 266');
      },
      async (lab) => {
        await play(
          lab,
          ['Change both to twelfths', 'Open a whole: 415 over 12', '27 over 12'],
          'then open a whole',
        );
        await play(
          lab,
          ['25 over 6 − 7 over 4', '50 over 12 − 21 over 12', '29 over 12'],
          'never need to open',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-multiplying-by-a-mixed-number`,
    steps: [
      async (lab) => {
        await lab.tap('9');
        await says(lab, '6 + 3');
        await play(lab, ['18', '4', '22'], '6 × 2 ÷ 3 = 4');
        await play(lab, ['40', '2', '42'], 'A quarter of 8');
        await play(lab, ['10', '33 over 4', '133 over 4'], '154 = 334');
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0a-dividing-by-a-fraction`,
    steps: [
      async (lab) => {
        await play(lab, times('Fill in 3 parts', 5), '15 ÷ 3 = 5');
        await play(lab, times('Fill in 2 parts', 7), '14 ÷ 2 = 7');
        for (const name of times('Fill in 3 parts', 3)) await lab.tap(name);
        await lab.tap('31 over 5');
        await says(lab, 'one fifth of a whole');
        await play(lab, ['31 over 3'], '1 is left');
      },
      async (lab) => {
        await play(lab, ['6 × 7 over 3', '2 × 7'], 'divided by 3');
      },
      'work',
    ],
  },
  {
    slug: `${S}6-0a-adding-and-subtracting-fractions`,
    steps: [
      async (lab) => {
        await play(lab, times('One part more', 8), '5 tenths and 4 tenths');
        await play(lab, times('One part more', 10), '12 is enough');
        await play(lab, times('One part more', 22), '24 is the first');
      },
      async (lab) => {
        await play(
          lab,
          ['1 over 4 + 1 over 2 = 3 over 4', '7 over 8 − 6 over 8'],
          'The bracket first',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}6-0b-reordering-to-make-wholes`,
    steps: [
      async (lab) => {
        await lab.tap('Number 1: 3 over 7');
        await lab.tap('Number 2: 5 over 6');
        await says(lab, 'do not make a whole number');
        await play(
          lab,
          ['Number 1: 3 over 7', 'Number 3: 4 over 7', 'Number 2: 5 over 6', 'Number 4: 1 over 6'],
          '1 + 1 = 2',
        );
        await play(
          lab,
          [
            'Number 1: 5 over 4',
            'Number 3: 3 over 4',
            'Number 4: minus 1 over 3',
            'Number 2: minus 2 over 3',
          ],
          '2 − 1 = 1',
        );
        await play(lab, ['Number 1: 5 over 8', 'Number 3: 3 over 8'], '1 + ');
        await lab.tap('Number 2: 7');
        await lab.tap('Number 3: 18');
        await says(lab, 'whole numbers already');
        await play(
          lab,
          ['Number 1: 2 over 9', 'Number 3: 18', 'Number 2: 7', 'Number 4: 3 over 7'],
          '4 × 3 = 12',
        );
      },
      async (lab) => {
        await play(
          lab,
          ['(31 over 5 + 14 over 5) + 23 over 4', '5 + 23 over 4'],
          'from the fifths',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}6-0c-the-distributive-law-with-fractions`,
    steps: [
      async (lab) => {
        const one = 'Next line: One by one';
        for (const end of ['16 ÷ 8 is easy', 'stays in the bracket'])
          await play(
            lab,
            [
              ...times(one, 3),
              ...times('Next line: Take the fraction out', 3),
              'Easier: Take the fraction out',
            ],
            end,
          );
      },
      async (lab) => {
        await play(lab, ['5 over 9 × (11 + 7)', '5 over 9 × 18', '5 × 2'], '18 ÷ 9 = 2');
        await play(lab, ['(6 + 14) × 7 over 10', '20 × 7 over 10'], 'does not matter');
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
