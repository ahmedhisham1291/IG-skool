// The lesson labs of Level 8, chapter 6 (Collecting data), played by touch: the
// plans, tallies and samples each lab is built round, then every question with its usual mistakes.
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
const S = 'y8-6-';
const [TAKE, LEAVE, DRAW] = ['Take this person', 'Leave it out', 'Draw a number'];
const SAMPLE = 'Take this sample';
const AGAIN = 'Take another sample';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
/** Each number is drawn first, then taken or left out. */
const draws = (answers: string[]) => answers.flatMap((answer) => [DRAW, answer]);
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-planning-an-investigation`,
    steps: [
      async (lab) => {
        await lab.tap('Price');
        await says(lab, 'about money');
        await play(lab, ['Size of the kite', 'Height it reaches', 'Colour'], 'compares sizes');
        await play(lab, ['Time for 5 m', 'Mass of the boat', 'Material'], 'only once');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-types-of-data`,
    steps: [
      async (lab) => {
        await lab.tap('Look between them');
        await lab.tap('Continuous');
        await says(lab, 'no 3.5 eggs');
        await play(lab, ['Discrete'], 'there is nothing');
        await play(lab, ['Look between them', 'Continuous'], 'always another one');
        await play(lab, ['Categorical'], 'values are words');
      },
      async (lab) => {
        const [C, D, M] = ['Categorical', 'Discrete', 'Continuous'] as const;
        await play(lab, [D, C, M, D, M], 'A number can be a name');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0c-collecting-the-data`,
    steps: [
      async (lab) => {
        const [foot, bike, bus, other] = ['On foot', 'By bike', 'By bus', 'Other'] as const;
        await lab.tap(foot);
        await says(lab, 'rides a bike');
        await play(lab, [bike, foot, foot, other, foot, foot, bus, foot], 'make a bundle');
        const [yes, no, oldYes, oldNo] = [
          'Under 12, yes',
          'Under 12, no',
          '12 or older, yes',
          '12 or older, no',
        ] as const;
        await play(lab, [yes, oldNo, oldYes, no, oldNo, yes], 'holds both facts');
      },
      async (lab) => {
        const [sheet, talk, watch] = ['Questionnaire', 'Interview', 'Observation'] as const;
        await play(lab, [watch, sheet, talk, watch, talk], 'Things you can see');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0d-grouping-data`,
    steps: [
      async (lab) => {
        const [a, b, c, d] = ['0 ≤ t < 10', '10 ≤ t < 20', '20 ≤ t < 30', '30 ≤ t < 40'] as const;
        await lab.tap(b);
        await lab.tap(a);
        await lab.tap(b);
        await says(lab, 'It starts the next class');
        await play(lab, [c, c, b, d, b], 'only one place');
        await play(lab, ['5–9', '0–4', '10–14', '5–9', '15 or more', '10–14'], 'there is no gap');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-population-and-sample`,
    steps: [
      async (lab) => {
        await lab.tap('Ten fish from the warm corner');
        await lab.tap('This sample is fair');
        await says(lab, 'like the warm corner');
        await play(
          lab,
          ['Some fish from every part of the pond', 'This sample is fair'],
          '40% are red',
        );
      },
      async (lab) => {
        const [all, part] = ['Population', 'Sample'] as const;
        await play(lab, [all, part, part, all, all], 'also melons or candles');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-random-samples`,
    steps: [
      async (lab) => {
        await lab.tap(DRAW);
        await lab.tap(LEAVE);
        await says(lab, 'the same chance');
        await play(lab, [TAKE, ...draws([TAKE, LEAVE, TAKE, TAKE, TAKE])], 'only once');
        await play(
          lab,
          draws([TAKE, LEAVE, TAKE, TAKE, LEAVE, TAKE, LEAVE, TAKE, TAKE]),
          'not on the list',
        );
      },
      async (lab) => {
        const [good, bad] = ['Advantage', 'Disadvantage'] as const;
        await play(lab, [good, good, bad, bad, bad], 'Every way has both');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0c-systematic-samples`,
    steps: [
      async (lab) => {
        await lab.tap(SAMPLE);
        await says(lab, '14 names');
        await play(lab, [...times('Longer jump', 2), SAMPLE], '40 ÷ 8 = 5');
        await play(lab, [...times('Longer jump', 3), SAMPLE], '13, 22, 31, 40, 49');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0d-comparing-sampling-methods`,
    steps: [
      async (lab) => {
        await lab.tap('All 20 people in the new bus');
        await lab.tap('This sample is fair');
        await says(lab, 'they all use this bus');
        await play(
          lab,
          ['Every 5th person on a list, from number 5', 'This sample is fair'],
          'Only ten people',
        );
      },
      async (lab) => {
        const [good, bad] = ['Advantage', 'Disadvantage'] as const;
        await play(lab, [good, good, bad, bad, good], 'it leaves people out');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0e-does-the-sample-support-the-conjecture`,
    steps: [
      async (lab) => {
        await lab.tap(AGAIN);
        await lab.tap(AGAIN);
        await lab.tap('It is proved');
        await says(lab, 'not all visitors');
        await play(lab, ['The samples support it'], '33 of 60');
        await play(lab, [AGAIN, AGAIN, 'The samples do not support it'], '27 by car');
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
