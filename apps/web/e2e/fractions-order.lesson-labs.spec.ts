// The lesson labs of Level 9, chapter 8 (Fractions), played by touch: the
// divisions, blocks and fractions each lab is built round, then every question with its usual mistakes.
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
const S = 'y8-8-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const SIMPLE = 'It is in its simplest form';
const top = (n: number, which: string) => `${n} on top, ${which} fraction`;
const below = (n: number, which: string) => `${n} below, ${which} fraction`;
const TURN = 'Turn the second fraction over';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-terminating-or-recurring`,
    steps: [
      async (lab) => {
        await lab.tap('Divide both by 2');
        await says(lab, 'You cannot divide both 7 and 40 by 2');
        await lab.tap(SIMPLE);
        await lab.tap('3');
        await says(lab, 'not in the 3 times table');
        await play(lab, ['2', '2', '2', '5', 'It terminates'], '0.175');
        await play(lab, [SIMPLE, '2', '2', '3', 'It recurs'], 'The 3 makes it recur');
        await lab.tap(SIMPLE);
        await says(lab, 'have a common factor');
        await play(
          lab,
          ['Divide both by 3', SIMPLE, '2', '2', '2', 'It terminates'],
          'but it cancels',
        );
        await play(lab, ['Divide both by 5', SIMPLE, '7', 'It recurs'], 'the 7 stays');
      },
      async (lab) => {
        const go = 'Next digit';
        const again = 'It repeats from here';
        await play(lab, [...times(go, 4), 'It ends here'], 'remainder 0');
        await lab.tap(again);
        await says(lab, 'No remainder came twice');
        await play(lab, [...times(go, 2), again], '1 and 8 repeat');
        await play(lab, [...times(go, 2), again], 'only the 6');
        for (const name of times(go, 7)) await lab.tap(name);
        await says(lab, 'you had the remainder 3 before');
        await play(lab, [again], '6 digits');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-recurring-decimals-to-fractions`,
    steps: [
      async (lab) => {
        await play(lab, times('One more', 6), 'put it over 9');
        await play(lab, times('One more', 4), '5 elevenths');
        await play(lab, times('One more', 5), 'simplest form');
        await play(lab, times('One more', 4), '5 × 27');
      },
      async (lab) => {
        const [nine, eleven, all] = [
          '1 over 9 = 0.1 recurring',
          '1 over 11 = 0.0 recurring 9 recurring',
          '1 over 99 = 0.0 recurring 1 recurring',
        ];
        await lab.tap(all);
        await says(lab, 'Only one digit repeats');
        await play(lab, [nine, eleven, all, eleven, all], 'every block of two digits works');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-fractions-and-the-order-of-operations`,
    steps: [
      async (lab) => {
        await lab.tap('1 over 2 + 3 over 4');
        await says(lab, 'Multiply before you add');
        await play(lab, ['3 over 4 × 2 over 3'], 'before the +');
        await play(lab, ['The bracket', 'The power'], 'then ×');
        await play(lab, ['4 over 5 ÷ 2 over 5'], 'you would get 4');
        await play(lab, ['1 − 1 over 4', 'The power', '3 over 4 ÷ 9 over 16'], '− at the end');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-cancelling-before-multiplying`,
    steps: [
      async (lab) => {
        const [a, b] = ['first', 'second'];
        await lab.tap(top(6, a));
        await lab.tap(top(5, b));
        await says(lab, 'one number on top and one below');
        await play(lab, [top(6, a), below(12, b)], 'divided by 6');
        await play(lab, [top(8, a), below(20, b), top(9, b), below(15, a)], '9 and 15 by 3');
        await play(lab, [top(14, a), below(28, b), top(15, b), below(25, a)], 'more work');
        await play(lab, [top(9, a), below(27, b), top(10, b), below(4, a)], '10 and 4 by 2');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-cancelling-before-dividing`,
    steps: [
      async (lab) => {
        const [a, b] = ['first', 'second'];
        await lab.tap(top(5, a));
        await says(lab, 'First make it a multiplication');
        await play(lab, [TURN, top(5, a), below(15, b), top(16, b), below(8, a)], '16 and 8 by 8');
        await play(lab, [TURN, top(9, a), below(3, b), top(7, b), below(14, a)], 'more than once');
        await play(lab, [TURN, top(4, a), below(8, b), top(25, b), below(15, a)], '25 and 15 by 5');
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0a-decimals-as-fractions`,
    steps: [
      async (lab) => {
        await play(lab, [...times('One part more', 2), ...times('Fill one more', 2)], '3 × 6 = 18');
        await play(lab, [...times('One part more', 3), 'Fill one more'], '2 × 7 = 14');
        await play(lab, [...times('One part more', 6), ...times('Fill one more', 4)], '5 × 5 = 25');
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0b-decimal-or-fraction`,
    steps: [
      async (lab) => {
        const walk = (n: number, k: number) => [
          ...times('Next line: Decimals', n),
          ...times('Next line: Fractions', k),
        ];
        const [dec, frac] = ['Easier: Decimals', 'Easier: Fractions'];
        for (const name of [...walk(2, 4), frac]) await lab.tap(name);
        await says(lab, 'more work');
        await play(lab, [dec], 'adding decimals is quick');
        await play(lab, [...walk(3, 2), frac], 'cancel at once');
        await play(lab, [...walk(4, 2), frac], 'A quarter of 36');
        await play(lab, [...walk(2, 3), dec], 'Just add');
      },
      async (lab) => {
        const [dec, frac] = ['Decimals', 'Fractions'];
        await play(lab, [dec, frac, frac, dec, frac], 'does the decimal end');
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
