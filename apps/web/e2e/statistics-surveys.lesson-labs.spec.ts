// The lesson labs of Level 9, chapter 6 (Statistical investigations), played by touch: the
// samples, groups and graphs each lab is built round, then every question with its usual mistakes.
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
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-testing-predictions`,
    steps: [
      async (lab) => {
        await play(
          lab,
          [...times('Measure 3 more in each group', 3), 'The data support the prediction'],
          'it stayed',
        );
        for (const name of times('Measure 3 more in each group', 3)) await lab.tap(name);
        await lab.tap('The data support the prediction');
        await says(lab, 'Look at the means now');
        await play(lab, ['The data do not support it'], 'the start was luck');
      },
      async (lab) => {
        await lab.tap('Counted');
        await says(lab, 'not a number');
        await play(
          lab,
          ['Words', 'Counted', 'Measured', 'Measured', 'Words'],
          'can have any value',
        );
        const need = 'You need it';
        const not = 'You do not need it';
        await play(lab, [need, need, not, not], 'ask for these two');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-biased-samples`,
    steps: [
      async (lab) => {
        await lab.tap('Ask at the bike stand');
        await lab.tap('This sample is fair');
        await says(lab, 'nearly everybody has a bike');
        await play(
          lab,
          ['Draw ten names from the full list', 'This sample is fair'],
          '40% of everybody',
        );
        await lab.tap('Ask 20 people outside the stadium');
        await lab.tap('This sample is fair');
        await says(lab, 'more football fans');
        await play(
          lab,
          ['Draw ten names from the full list', 'This sample is fair'],
          'Ten people chosen well',
        );
      },
      async (lab) => {
        const [where, when, who] = ['The place', 'The time', 'Who answers'];
        await play(lab, [where, when, who, where, who], 'where, when, and who');
        const miss = 'It misses people';
        await play(lab, [miss, 'It takes long', 'Few people answer', miss], 'Two ways together');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-biased-questions`,
    steps: [
      async (lab) => {
        await lab.tap('the new school logo,');
        await says(lab, 'only say what the question is about');
        await play(lab, ['Surely you like', 'don’t you?'], 'easy to say too');
        await play(lab, ['waste your time'], 'No judging word');
        await play(lab, ['All clever people read every day.'], 'the question is fair');
      },
      async (lab) => {
        await lab.tap('A gap');
        await says(lab, 'exactly one box');
        await play(lab, ['Good', 'A gap', 'An overlap', 'A gap', 'Good'], 'the ends of the boxes');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0c-a-sample-in-proportion`,
    steps: [
      async (lab) => {
        const move = (from: string, to: string, n: number) => [
          ...times(`One less: ${from}`, n),
          ...times(`One more: ${to}`, n),
        ];
        await lab.tap('One less: Experts');
        await says(lab, '1 still to give');
        await lab.tap('One more: Experts');
        await play(lab, move('Experts', 'Beginners', 2), '12 of 20');
        await play(
          lab,
          [...move('Morning', 'Weekend', 1), ...move('Evening', 'Weekend', 4)],
          'one of every ten',
        );
        await play(lab, move('Apple', 'Orange', 2), 'half of the sample');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0d-misleading-conclusions`,
    steps: [
      async (lab) => {
        await play(lab, times('Show one more on the left', 4), 'goes up by 40');
        await play(lab, times('Show one more on the left', 3), 'lost half');
      },
      async (lab) => {
        await play(lab, times('Narrower', 4), '4 times as large');
        await play(lab, times('Narrower', 6), '3 × 3 = 9');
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
