// The lesson labs of Learner 9, chapter 13 (Position and transformation), played by touch: the maps and grids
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
const S = 'y8-13-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-bearings-on-a-scale-drawing`,
    steps: [
      async (lab) => {
        await play(
          lab,
          [
            ...times('Turn 30 degrees more', 4),
            ...times('Turn back 5 degrees', 2),
            ...times('1 cm longer', 4),
          ],
          '50 ÷ 10 = 5 cm',
        );
        await play(
          lab,
          [
            ...times('Turn 30 degrees more', 2),
            ...times('Turn 5 degrees more', 2),
            ...times('1 cm longer', 5),
          ],
          'three figures',
        );
        await play(
          lab,
          [...times('1 cm longer', 3), ...times('Turn back 30 degrees', 4), 'Turn 5 degrees more'],
          'to the left of north',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-finding-a-position-from-two-bearings`,
    steps: [
      async (lab) => {
        await play(
          lab,
          ['A 30 degrees more', 'A 10 degrees more', 'B back 30 degrees', 'B back 10 degrees'],
          'in the middle',
        );
        await play(
          lab,
          [...times('A 30 degrees more', 4), ...times('B 30 degrees more', 2)],
          'goes down',
        );
        await play(lab, ['A back 30 degrees', ...times('B back 30 degrees', 2)], 'nearer to A');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0c-the-return-journey`,
    steps: [
      async (lab) => {
        await play(
          lab,
          ['Turn back 30 degrees', 'Turn back 10 degrees', ...times('1 cm longer', 2)],
          '50 km on 320°',
        );
        await play(
          lab,
          [...times('Turn 30 degrees more', 5), ...times('1 cm longer', 6)],
          '180 km',
        );
        await play(
          lab,
          [...times('1 cm longer', 6), ...times('Turn 30 degrees more', 3)],
          'home is east',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-points-on-a-line-segment`,
    steps: [
      async (lab) => {
        await play(lab, times('One part on', 2), '(4, 6)');
        await play(lab, ['One part on', 'One part back', ...times('One part on', 3)], '(7, 4)');
        await play(lab, times('One part on', 2), '(0, 1)');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-combining-transformations`,
    steps: [
      async (lab) => {
        await lab.tap('P');
        await says(lab, 'the mirror line x = 3');
        await lab.tap('R');
        await says(lab, 'moved, not reflected');
        await lab.tap('Q');
        await lab.tap('R');
        await says(lab, 'to the left');
        await play(lab, ['P'], 'turns the shape over');
        await lab.tap('P');
        await says(lab, 'anticlockwise');
        await play(lab, ['R', 'Q'], 'never moved');
        await play(lab, ['Q', 'R'], 'The order matters');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-describing-transformations`,
    steps: [
      async (lab) => {
        await lab.tap('Rotation');
        await says(lab, 'like in a mirror');
        await play(lab, ['Reflection', ...times('Mirror line more', 2)], 'in the middle');
        await lab.tap('Reflection');
        await says(lab, 'not turned over');
        await play(
          lab,
          ['Translation', ...times('Across more', 3), ...times('Up less', 2)],
          '4 right and 2 down',
        );
        await lab.tap('Translation');
        await says(lab, 'points another way');
        await play(
          lab,
          ['Rotation', 'Angle more', 'Centre x more', 'Centre y more'],
          '90° clockwise',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-describing-an-enlargement`,
    steps: [
      async (lab) => {
        await play(lab, ['Scale factor more', 'Centre x more', 'Centre y less'], 'The rays meet');
        await play(lab, ['Scale factor more', 'Centre x more', 'Centre y less'], 'centre (8, 0)');
        await play(
          lab,
          ['Scale factor more', 'Centre x more', 'Centre y more'],
          'inside the shape',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0b-perimeter-and-area-after-enlarging`,
    steps: [
      async (lab) => {
        await play(lab, times('Scale factor more', 2), 'The area is × 9');
        await play(lab, times('Scale factor more', 3), '4 × 4 = 16');
        await play(lab, ['Scale factor more'], '24 cm²');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0c-enlarging-from-a-centre-inside-a-shape`,
    steps: [
      async (lab) => {
        await lab.tap('(9, 6)');
        await says(lab, 'Count from the centre');
        await play(lab, ['(1, 0)', '(7, 0)', '(7, 6)', '(1, 6)'], 'grows to all sides');
        await lab.tap('(0, 0)');
        await says(lab, 'it does not add');
        await play(lab, ['(1, 1)', '(7, 1)', '(7, 5)', '(1, 5)'], 'more to the right');
        await play(lab, ['(1, 1)', '(7, 1)', '(3, 7)'], 'stays above it');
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
