// The lesson labs of Learner 8, chapter 1 (Integers), played by touch: the step each lab is built
// round, then every guided question and every practice question with its usual mistakes.
import { expect, test } from '@playwright/test';

import { touchTap } from './lab-helpers';
import { openPlainLab, type PlainLab, playPractice, playQuestions } from './plain-lab';

/** Taps the same button a number of times. */
const times = async (lab: PlainLab, name: string, n: number) => {
  for (let i = 0; i < n; i += 1) await lab.tap(name);
};
const says = (lab: PlainLab, words: string) => expect(lab.feedback).toContainText(words);
const eq = (lab: PlainLab) => lab.page.locator('#eq');

interface Walk {
  slug: string;
  /** The step that is not a list of questions, to its end. */
  first?: (lab: PlainLab) => Promise<void>;
  /** The guided lists: the tab and its data. */
  lists: [string, string][];
}

const WALKS: Walk[] = [
  {
    slug: 'y8-1-1-0a-factors',
    first: async (lab) => {
      await times(lab, 'More rows', 2);
      await says(lab, '1, 2, 3, 4, 6, 12');
      await lab.tap('Next number');
      await times(lab, 'More rows', 2);
      await says(lab, '3 is not a factor of 20');
      await lab.tap('More rows');
      await says(lab, '1, 2, 4, 5, 10, 20');
      await lab.fits();
      await lab.tap('Next number');
      await times(lab, 'More rows', 3);
      await says(lab, 'write 4 once');
      await lab.tap('More rows');
      await lab.tap('Next: List');
    },
    lists: [
      ['list', 'list'],
      ['gaps', 'gaps'],
    ],
  },
  {
    slug: 'y8-1-1-0b-multiples',
    first: async (lab) => {
      await times(lab, 'One jump more', 7);
      await says(lab, '42 = 7 × 6');
      await lab.tap('Next task');
      await times(lab, 'One jump more', 7);
      await lab.tap('Next task');
      await lab.tap('It cannot land on 50');
      await says(lab, 'Jump closer first');
      await times(lab, 'One jump more', 7);
      await lab.tap('It cannot land on 50');
      await says(lab, '50 is not a multiple of 7');
      await lab.tap('Next: Grid');
    },
    lists: [
      ['grid', 'grid'],
      ['test', 'test'],
    ],
  },
  {
    slug: 'y8-1-1-0c-prime-numbers',
    first: async (lab) => {
      await lab.tap('Not prime');
      await says(lab, 'None do');
      await lab.tap('Prime');
      await lab.tap('Next number');
      await lab.tap('Prime');
      await says(lab, 'Try more rows');
      await times(lab, 'More rows', 2);
      await lab.tap('Not prime');
      await says(lab, '9 = 3 × 3');
      await lab.tap('Next number');
      await lab.tap('Prime');
      await lab.tap('Next number');
      await lab.tap('Not prime');
      await says(lab, '15 = 3 × 5');
      await lab.tap('Next: Sieve');
      await lab.tap('1, cross it out');
      await lab.tap('Cross out multiples of 2');
      await says(lab, '23 more');
      await lab.tap('Cross out multiples of 4');
      await says(lab, 'Nothing new');
      await lab.tap('Cross out multiples of 3');
      await lab.fits();
      await lab.tap('Cross out multiples of 5');
      await says(lab, '15 primes');
      await expect(lab.page.locator('.tile.good')).toHaveCount(15);
      await lab.tap('Next: Test');
    },
    lists: [['test', 'test']],
  },
  {
    slug: 'y8-1-1-0d-prime-factors',
    first: async (lab) => {
      await lab.tap('Split into 6 × 10');
      await touchTap(lab.page, '[data-h="n1"]');
      await lab.tap('Split into 2 × 5');
      await lab.fits();
      await lab.tap('Split into 2 × 3');
      await expect(eq(lab)).toHaveText('60 = 2 × 2 × 3 × 5');
      await lab.tap('Next tree');
      await expect(lab.page.getByRole('button', { name: 'Split into 6 × 10' })).toBeDisabled();
      await lab.tap('Split into 2 × 30');
      await lab.tap('Split into 5 × 6');
      await lab.tap('Split into 2 × 3');
      await says(lab, 'the same primes');
      await lab.tap('Next tree');
      await lab.tap('Split into 7 × 12');
      await lab.tap('Split into 2 × 6');
      await lab.tap('Split into 2 × 3');
      await expect(eq(lab)).toHaveText('84 = 2 × 2 × 3 × 7');
      await lab.tap('Next: Powers');
    },
    lists: [
      ['powers', 'powers'],
      ['squares', 'squares'],
    ],
  },
  {
    slug: 'y8-1-1-0e-highest-common-factor',
    first: async (lab) => {
      await lab.tap('No more pairs');
      await says(lab, 'Look again');
      await touchTap(lab.page, '[data-h="left0"]');
      await touchTap(lab.page, '[data-h="left0"]');
      await says(lab, 'There is no 2 left');
      await touchTap(lab.page, '[data-h="right0"]');
      await lab.tap('No more pairs');
      await expect(eq(lab)).toHaveText('HCF = 2 × 3 = 6');
      await lab.tap('Next pair');
      await touchTap(lab.page, '[data-h="left0"]');
      await touchTap(lab.page, '[data-h="left0"]');
      await lab.tap('No more pairs');
      await expect(eq(lab)).toHaveText('HCF = 2 × 2 = 4');
      await lab.tap('Next pair');
      await lab.tap('No more pairs');
      await expect(eq(lab)).toHaveText('HCF = 1');
      await lab.tap('Next: Powers');
    },
    lists: [
      ['powers', 'powers'],
      ['use', 'use'],
    ],
  },
  {
    slug: 'y8-1-1-0f-lowest-common-multiple',
    first: async (lab) => {
      await times(lab, 'Blue jumps 4', 4);
      await says(lab, 'jumped past');
      await lab.tap('Start again');
      await times(lab, 'Blue jumps 4', 3);
      await times(lab, 'Gold jumps 6', 2);
      await says(lab, 'is 12, not 24');
      await lab.tap('Next pair');
      await times(lab, 'Blue jumps 6', 3);
      await times(lab, 'Gold jumps 9', 2);
      await says(lab, 'is 18, not 54');
      await lab.tap('Next pair');
      await times(lab, 'Blue jumps 5', 3);
      await lab.tap('Gold jumps 15');
      await says(lab, '15 is already a multiple of 5');
      await lab.tap('Next: Primes');
    },
    lists: [['primes', 'primes']],
  },
  {
    slug: 'y8-1-2-0a-multiplying-integers',
    first: async (lab) => {
      await lab.tap('−16');
      await says(lab, '4 more');
      for (const n of ['−8', '−4', '0', '4', '8', '12']) await lab.tap(n);
      await says(lab, 'A negative times a negative is positive');
      await lab.tap('Next: Signs');
    },
    lists: [
      ['signs', 'signs'],
      ['pyramid', 'pyramids'],
    ],
  },
  {
    slug: 'y8-1-2-0b-dividing-integers',
    lists: [
      ['undo', 'undo'],
      ['signs', 'signs'],
      ['missing', 'missing'],
    ],
  },
  {
    slug: 'y8-1-2-0c-order-of-operations-with-integers',
    first: async (lab) => {
      await lab.tap('+ after 3');
      await says(lab, '× comes before +');
      await lab.tap('× after −5');
      await lab.tap('+ after 3');
      await lab.tap('Next sum');
      await lab.tap('× after 4');
      await says(lab, 'Start from the left');
      await lab.tap('÷ after −24');
      await lab.tap('× after −6');
      await lab.tap('Next sum');
      await lab.tap('+ after 9)');
      await says(lab, 'Brackets first');
      await lab.tap('− after (5');
      await lab.tap('× after −2');
      await lab.tap('+ after 8');
      await lab.tap('Next sum');
      await lab.tap('× after 2');
      await says(lab, 'The power comes first');
      await lab.tap('Work out the power');
      await lab.tap('× after 2');
      await lab.tap('− after 10');
      await lab.tap('Next: Squares');
    },
    lists: [
      ['squares', 'squares'],
      ['move', 'move'],
    ],
  },
  {
    slug: 'y8-1-3-0a-squares-and-square-roots',
    first: async (lab) => {
      await lab.tap('Five more');
      await lab.tap('One more');
      await says(lab, 'other side of 0');
      await lab.tap('No number works');
      await says(lab, 'Two numbers do work');
      await times(lab, 'Five less', 4);
      await times(lab, 'One more', 2);
      await says(lab, 'both have the square 81');
      await lab.tap('Next square');
      await times(lab, 'Five more', 2);
      await lab.tap('One less');
      await times(lab, 'Five less', 5);
      await lab.tap('One more');
      await says(lab, 'both have the square 144');
      await lab.tap('Next square');
      await lab.tap('No number works');
      await says(lab, 'never negative');
      await lab.tap('Next: Root');
    },
    lists: [
      ['root', 'roots'],
      ['solve', 'solve'],
    ],
  },
  {
    slug: 'y8-1-3-0b-cubes-and-cube-roots',
    first: async (lab) => {
      await times(lab, 'One less', 5);
      await says(lab, 'the sign is not');
      await times(lab, 'One more', 8);
      await says(lab, 'Only 4 works');
      await lab.tap('Next cube');
      await times(lab, 'One less', 4);
      await says(lab, 'negative cube');
      await lab.tap('Next cube');
      await times(lab, 'One less', 6);
      await says(lab, 'keeps the sign');
      await lab.tap('Next: Root');
    },
    lists: [
      ['root', 'roots'],
      ['solve', 'solve'],
    ],
  },
  {
    slug: 'y8-1-3-0c-types-of-number',
    lists: [
      ['sort', 'sort'],
      ['write', 'write'],
    ],
  },
  {
    slug: 'y8-1-4-0a-powers-and-the-zero-index',
    first: async (lab) => {
      await times(lab, 'Index one more', 3);
      await says(lab, 'Five 2s');
      await lab.tap('Next power');
      await times(lab, 'Index one more', 2);
      await says(lab, 'Four 3s');
      await lab.tap('Next power');
      await times(lab, 'Index one less', 3);
      await expect(eq(lab)).toHaveText('50 = 1');
      await lab.tap('Next: Zero');
    },
    lists: [
      ['zero', 'zero'],
      ['compare', 'compare'],
    ],
  },
  {
    slug: 'y8-1-4-0b-multiplying-powers',
    first: async (lab) => {
      await times(lab, 'Second index one more', 2);
      await says(lab, 'You add the indices');
      await lab.tap('Next goal');
      await times(lab, 'Second index one less', 2);
      await lab.tap('First index one more');
      await says(lab, '33 × 33 = 36');
      await lab.tap('Next goal');
      await times(lab, 'First index one less', 3);
      await lab.tap('Second index one more');
      await says(lab, '30 = 1');
      await lab.tap('Next: Again');
    },
    lists: [
      ['again', 'again'],
      ['change', 'change'],
    ],
  },
  {
    slug: 'y8-1-4-0c-dividing-powers',
    first: async (lab) => {
      await times(lab, 'Cancel the 2', 2);
      await says(lab, 'Three 2s are left');
      await lab.tap('Next division');
      await times(lab, 'Cancel the 7', 4);
      await lab.tap('Next division');
      await times(lab, 'Cancel the 3', 4);
      await says(lab, 'Only 1s are left');
      await lab.tap('Next: Missing');
    },
    lists: [
      ['missing', 'missing'],
      ['change', 'change'],
    ],
  },
];

for (const walk of WALKS) {
  test(`${walk.slug}: the steps`, async ({ page }) => {
    const lab = await openPlainLab(page, walk.slug);
    if (walk.first) await walk.first(lab);
    for (const [tab, name] of walk.lists) {
      await expect(page.locator(`.tab[data-tab="${tab}"]`)).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await playQuestions(lab, walk.slug, name, 'Next task');
      await page.getByRole('button', { name: /^Next: / }).tap();
    }
    await expect(page.locator('.tab[data-tab="practice"]')).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
  test(`${walk.slug}: the practice`, async ({ page }) => {
    await playPractice(await openPlainLab(page, walk.slug), walk.slug);
  });
}
