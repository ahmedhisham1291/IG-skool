// The lesson labs of Level 8, the recaps of chapters 5, 6, 7 and 9, played by touch: the
// drawings, samples, sums and sequences each lab is built round, then every question with its usual mistakes.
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
    slug: 'y8-5-6-constructions-part-2',
    steps: [
      async (lab) => {
        await lab.tap('Compass point on the line. An arc that goes through P.');
        await says(lab, 'Start at P');
        await play(
          lab,
          [
            'Compass point on P. An arc that cuts the line twice.',
            'Equal arcs from the two crossings, on the other side.',
            'Join P with the new crossing.',
          ],
          'That makes a kite',
        );
        await play(
          lab,
          [
            'Equal arcs from P on both sides.',
            'Open wider. Equal arcs from both points.',
            'Join P with the crossing.',
          ],
          '180° ÷ 2 = 90°',
        );
      },
      async (lab) => {
        await play(
          lab,
          [
            'Draw QR = 3.6 cm.',
            'A right angle at Q, and a long line up.',
            'An arc of 6 cm from R.',
            'Join P with Q and R.',
          ],
          'it is the hypotenuse',
        );
      },
      async (lab) => {
        await play(
          lab,
          [
            'Opening AB. Arcs from A and from B.',
            'Join A and C: that is 60°.',
            'Equal arcs from B and from C.',
            'Join A with the new crossing.',
          ],
          '60° ÷ 2 = 30°',
        );
        await play(
          lab,
          [
            'An arc from A that cuts both arms of the right angle on the left.',
            'Equal arcs from the two crossings.',
            'Join A with the new crossing.',
          ],
          '90° + 45° = 135°',
        );
      },
      async (lab) => {
        await play(
          lab,
          ['Opening: the radius. Step it round the circle from A.', 'Join all points in order.'],
          '6 × 60° = 360°',
        );
        await play(
          lab,
          ['Bisect the angles at the centre.', 'Join all twelve points in order.'],
          '360° ÷ 30° = 12',
        );
        await play(
          lab,
          [
            'The perpendicular bisector of AE.',
            'Bisect the right angles at the centre.',
            'Join all eight points in order.',
          ],
          'then eight',
        );
      },
    ],
  },
  {
    slug: 'y8-6-3-sampling-part-2',
    steps: [
      async (lab) => {
        await lab.tap('Ask ten in the library');
        await lab.tap('This sample is fair');
        await says(lab, 'In the library');
        await play(
          lab,
          ['Take every 4th name of the full list', 'This sample is fair'],
          'has everybody on it',
        );
      },
      async (lab) => {
        await play(
          lab,
          ['The time', 'Who runs it', 'The place', 'Who replies', 'The place'],
          'who wants which result',
        );
      },
      async (lab) => {
        await play(lab, ['Everybody knows that', 'is terrible.'], 'easy to give');
        await play(lab, ['like a good child?'], 'does not judge');
      },
      async (lab) => {
        await play(
          lab,
          [...times('One less: Adults', 4), ...times('One more: Children', 4)],
          '70% of 20 is 14',
        );
      },
    ],
  },
  {
    slug: 'y8-7-9-making-fraction-calculations-easier-part-2',
    steps: [
      async (lab) => {
        await play(lab, ['The bracket', 'The power'], 'makes the bracket easy');
        await play(lab, ['The power', '64 over 100 × 25 = 64 ÷ 4'], 'four times');
        await play(lab, ['0.75 ÷ 3 over 8', '3 over 4 × 8 over 3 = 2'], 'From left to right');
      },
      async (lab) => {
        await play(lab, [...times('One part more', 2), ...times('Fill one more', 2)], '3 × 9 = 27');
        await play(lab, [...times('One part more', 6), ...times('Fill one more', 2)], '3 × 4 = 12');
      },
      async (lab) => {
        await play(
          lab,
          [
            ...times('Next line: Split 3.5', 4),
            ...times('Next line: Long way', 4),
            'Easier: Split 3.5',
          ],
          '7 × 8 = 56',
        );
        await play(
          lab,
          [
            ...times('Next line: Use decimals', 3),
            ...times('Next line: Use fractions', 3),
            'Easier: Use fractions',
          ],
          'is exact',
        );
      },
      'work',
    ],
  },
  {
    slug: 'y8-9-3-using-the-nth-term-part-2',
    steps: [
      async (lab) => {
        await play(lab, ['+ 3', '+ 5', '+ 7', '+ 2', '+ 2', 'Quadratic'], '2 and 2');
        await play(lab, ['+ 6', '+ 6', '+ 6', '+ 0', '+ 0', 'Linear'], 'Always + 6');
        await play(
          lab,
          ['+ 4', '+ 12', '+ 36', '+ 8', '+ 24', 'Neither'],
          '3 times the one before',
        );
      },
      async (lab) => {
        await play(lab, ['Power of n bigger', ...times('Number to add bigger', 3)], 'n² + 16');
        await play(lab, ['Power of n bigger', ...times('Number to add smaller', 3)], 'n³ − 4');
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
