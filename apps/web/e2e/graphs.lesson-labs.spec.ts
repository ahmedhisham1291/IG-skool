// The lesson labs of Learner 8, chapter 11 (Graphs), played by touch: the lines and graphs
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
const S = 'y8-11-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-writing-a-function`,
    steps: [
      async (lab) => {
        await play(lab, times('1 hour more', 5), '12 is always there');
        await play(lab, times('1 week more', 3), 'grows 4 each week');
        await play(lab, times('1 film more', 5), 'comes again for each film');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-using-a-function`,
    steps: [
      async (lab) => {
        await play(lab, times('n 1 more', 4), '20 ÷ 4 = 5');
        await play(lab, times('x 1 more', 4), '15 ÷ 3 = 5');
        await play(lab, times('x 1 less', 4), '−8 ÷ 2 = −4');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-plotting-a-straight-line-graph`,
    steps: [
      async (lab) => {
        await lab.tap('Put the point here');
        await says(lab, 'too high');
        await play(
          lab,
          [
            'Point lower',
            'Put the point here',
            ...times('Point higher', 2),
            'Put the point here',
            ...times('Point higher', 2),
            'Put the point here',
            ...times('Point higher', 2),
            'Put the point here',
            ...times('Point lower', 8),
            'Put the point here',
          ],
          'goes 2 up',
        );
        await play(
          lab,
          [
            ...times('Point higher', 4),
            'Put the point here',
            ...times('Point lower', 2),
            'Put the point here',
            ...times('Point lower', 2),
            'Put the point here',
            ...times('Point higher', 6),
            'Put the point here',
          ],
          'This line goes down',
        );
        await play(
          lab,
          [
            ...times('Point higher', 2),
            'Put the point here',
            'Point higher',
            'Put the point here',
            'Point higher',
            'Put the point here',
            ...times('Point lower', 4),
            'Put the point here',
          ],
          'One square up is 10',
        );
      },
      async (lab) => {
        await lab.tap('(1, 2)');
        await says(lab, 'is 3, not 2');
        await play(lab, ['(3, 7)', '(0, 1)', '(−2, −3)'], '2 times its x');
        await play(lab, ['(0, 6)', '(3, 0)', '(−1, 8)'], '6 + 2 = 8');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-horizontal-and-vertical-lines`,
    steps: [
      async (lab) => {
        await lab.tap('(1, 3)');
        await says(lab, 'The first number is');
        await play(lab, ['(3, 1)', '(3, −2)', '(3, 4)'], 'straight up and down');
        await play(lab, ['(0, −2)', '(4, −2)', '(−3, −2)'], 'is flat');
        await play(lab, ['(1, 3)', '(4, 0)', '(−2, 6)'], 'both numbers change');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0c-graphs-from-real-life`,
    steps: [
      async (lab) => {
        await lab.tap('It is here');
        await says(lab, 'It must be 24');
        await play(lab, [...times('On along the graph', 3), 'It is here'], '15 miles');
        await play(lab, [...times('On along the graph', 4), 'It is here'], 'starts at 30');
        await play(
          lab,
          [...times('On along the graph', 5), 'Back along the graph', 'It is here'],
          'After 4 minutes',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-gradient`,
    steps: [
      async (lab) => {
        for (const name of [...times('Across', 3), ...times('Up', 6), '3 ÷ 6 = ½'])
          await lab.tap(name);
        await says(lab, 'Turn it round');
        await play(lab, ['6 ÷ 3 = 2'], '2 up for each 1 across');
        await play(
          lab,
          [...times('Across', 2), ...times('Down', 6), '−6 ÷ 2 = −3'],
          'the gradient is −3',
        );
        await play(
          lab,
          [...times('Across', 9), 'Back', ...times('Up', 4), '4 ÷ 8 = ½'],
          'only ½ up',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-y-mx-c`,
    steps: [
      async (lab) => {
        await play(lab, ['Gradient more', ...times('Line lower', 2)], 'Gradient 2');
        await play(lab, [...times('Gradient less', 2), ...times('Line higher', 2)], '3 − x');
        await play(lab, ['Gradient less', ...times('Line higher', 3)], 'The same gradient ½');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-graphs-with-several-parts`,
    steps: [
      async (lab) => {
        await lab.tap('It is here');
        await says(lab, 'gets smaller');
        await play(lab, [...times('On along the graph', 5), 'It is here'], 'he is in the shop');
        await play(lab, [...times('On along the graph', 4), 'It is here'], 'the lines cross');
        await play(lab, [...times('On along the graph', 4), 'It is here'], 'stays at 60');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0b-speed-from-a-distance-time-graph`,
    steps: [
      async (lab) => {
        await play(
          lab,
          [...times('Across', 3), ...times('Up', 6), '120 ÷ 3 = 40 km/h'],
          '40 km in each hour',
        );
        for (const name of [...times('Across', 2), ...times('Down', 6), '−60 km/h'])
          await lab.tap(name);
        await says(lab, 'no minus');
        await play(lab, ['120 ÷ 2 = 60 km/h'], 'on the way back');
        await play(
          lab,
          [...times('Across', 3), ...times('Up', 6), '12 ÷ 0.5 = 24 km/h'],
          'half an hour',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0c-a-fixed-charge-and-a-rate`,
    steps: [
      async (lab) => {
        await play(lab, ['Gradient more', ...times('Line higher', 2)], 'It starts at 20');
        await play(
          lab,
          [...times('Gradient less', 2), ...times('Line higher', 4)],
          'the gradient is −10',
        );
        await play(lab, [...times('Gradient more', 2), 'Line higher'], '15 for each hour');
      },
      async (lab) => {
        await lab.tap('It is here');
        await says(lab, 'the same height');
        await play(lab, [...times('On along the graph', 2), 'It is here'], '70 dollars with both');
        await play(lab, [...times('On along the graph', 4), 'It is here'], 'it grows faster');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0d-the-shape-of-a-graph`,
    steps: [
      async (lab) => {
        await play(lab, ['A straight line', ...times('Pour a cup', 5)], 'the same amount');
        await lab.tap('Steep, then gentle');
        await says(lab, 'Below it is wide');
        await play(lab, ['Gentle, then steep', ...times('Pour a cup', 7)], 'lifts the water more');
        await play(lab, ['Steep, then gentle', ...times('Pour a cup', 7)], 'First it rises fast');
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
