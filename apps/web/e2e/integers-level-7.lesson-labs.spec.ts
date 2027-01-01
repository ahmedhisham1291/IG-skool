// The lesson labs of Level 8, chapter 1 (Integers), played by touch: the
// number line, lists and squares each lab is built round, then every question with its usual mistakes.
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
const WALKS: Walk[] = [
  {
    slug: 'y7-1-1-0a-adding-and-subtracting-integers',
    steps: [
      async (lab) => {
        const [left, right, far, there] = [
          '1 step left',
          '1 step right',
          '5 steps left',
          'This is the answer',
        ] as const;
        await lab.tap(there);
        await says(lab, 'Move first');
        await lab.tap(right);
        await lab.tap(there);
        await says(lab, 'To add a negative number, go left');
        await lab.tap(far);
        await lab.tap(there);
        await says(lab, 'exactly 8 steps');
        await play(lab, [...times(left, 4), there], '= −5');
        await play(lab, [far, left, there], 'further left');
        await play(lab, ['5 steps right', right, right, there], '= 3');
      },
      async (lab) => {
        await play(lab, ['Left', 'Left', 'Right', 'Right', 'Left'], 'the same right');
      },
      'work',
    ],
  },
  {
    slug: 'y7-1-2-0a-multiplying-and-dividing-integers',
    steps: [
      async (lab) => {
        await lab.tap('15');
        await says(lab, 'go down by 5 each time');
        await play(lab, ['5', '0', '−5', '−10'], '−2 × 5 = −10');
        await play(lab, ['−7', '0', '7', '14', '21'], 'past zero');
      },
      async (lab) => {
        await play(lab, ['Negative', 'Positive', 'Negative', 'Zero', 'Positive'], 'is the same');
      },
      'work',
    ],
  },
  {
    slug: 'y7-1-3-0a-lowest-common-multiples',
    steps: [
      async (lab) => {
        const next = (n: number) => `Next multiple of ${n}`;
        await lab.tap(next(8));
        await says(lab, 'already past the other list');
        await play(lab, [next(6), next(8), next(6), next(8), next(6)], 'smaller than 6 × 8');
        await play(lab, [5, 7, 5, 7, 5, 5, 7, 5, 7, 5].map(next), 'Here it is 5 × 7');
        await play(lab, times(next(4), 4), 'the LCM is 20 itself');
      },
      'work',
    ],
  },
  {
    slug: 'y7-1-4-0a-highest-common-factors',
    steps: [
      async (lab) => {
        await lab.tap('No');
        await says(lab, 'with nothing left');
        await play(lab, ['Yes', 'Yes', 'No', 'Yes', 'Yes', 'No'], 'the same pairs come back');
        await play(lab, ['Yes', 'Yes', 'No', 'Yes', 'No', 'No', 'No', 'Yes'], 'seven factors');
      },
      async (lab) => {
        await lab.tap('5');
        await says(lab, 'not in the list of 54');
        await play(lab, ['1', '2', '3', '6'], 'The HCF is 6');
        await play(lab, ['1'], 'so the HCF is 1');
      },
      'work',
    ],
  },
  {
    slug: 'y7-1-5-0a-tests-for-divisibility',
    steps: [
      async (lab) => {
        await lab.tap('No');
        await says(lab, 'The last digit is 0: even');
        await play(lab, ['Yes', 'Yes', 'Yes', 'Yes', 'No'], '8 does not go into 340');
        await play(lab, ['Yes', 'Yes', 'Yes', 'Yes', 'No'], 'so 6 goes in');
        await play(lab, ['Yes', 'No', 'Yes', 'No'], 'the difference is 11');
      },
      'work',
    ],
  },
  {
    slug: 'y7-1-6-0a-square-numbers-and-square-roots',
    steps: [
      async (lab) => {
        await play(lab, times('Side 1 more', 3), '√64 = 8');
        await play(lab, times('Side 1 more', 3), '√121 = 11');
        await play(lab, times('Side 1 more', 3), '√196 = 14');
      },
      async (lab) => {
        const [yes, no] = ['Square number', 'Not a square number'] as const;
        await play(lab, [yes, no, yes, yes, no], 'the two squares around it');
      },
      'work',
    ],
  },
  {
    slug: 'y7-1-6-0b-cube-numbers-and-cube-roots',
    steps: [
      async (lab) => {
        await play(lab, ['Side 1 more'], '∛8 = 2');
        await play(lab, times('Side 1 more', 2), '∛64 = 4');
        await play(lab, ['Side 1 less'], '∛125 = 5');
      },
      async (lab) => {
        await play(
          lab,
          ['Cube number', 'Square number', 'Both', 'Cube number', 'Both'],
          'in both lists',
        );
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
