// The lesson labs of Level 8, chapter 14 (Position and transformation), played by touch: the
// bearings, points and shapes each lab is built round, then every question with its usual mistakes.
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
const [L, R, U, D, PUT] = ['Left', 'Right', 'Up', 'Down', 'Put it here'] as const;
const WALKS: Walk[] = [
  {
    slug: 'y8-14-1-0a-three-figure-bearings',
    steps: [
      async (lab) => {
        const [far, more, back, less] = [
          'Turn 30 degrees more',
          'Turn 5 degrees more',
          'Turn back 30 degrees',
          'Turn back 5 degrees',
        ] as const;
        await play(lab, [far, far, ...times(more, 3)], '075°');
        await play(lab, [...times(far, 5), less], 'less than south');
        await play(lab, [back, back, ...times(less, 3)], '= 285°');
      },
      async (lab) => {
        await play(lab, ['045°', '090°', '315°', '225°', '315°'], 'clockwise from north');
      },
      'work',
    ],
  },
  {
    slug: 'y8-14-1-0b-back-bearings',
    steps: [
      async (lab) => {
        const [far, more, back, less] = [
          'Turn 30 degrees more',
          'Turn 5 degrees more',
          'Turn back 30 degrees',
          'Turn back 5 degrees',
        ] as const;
        await play(lab, [...times(back, 4), less], '= 235°');
        await play(lab, [back, back, ...times(less, 4)], '= 280°');
        await play(lab, [far, far, ...times(more, 3)], 'so 075°');
      },
      async (lab) => {
        const [add, off] = ['Add 180°', 'Subtract 180°'] as const;
        await play(lab, [add, off, add, off, add], 'between 000° and 360°');
      },
      'work',
    ],
  },
  {
    slug: 'y8-14-2-0a-the-midpoint-of-a-line-segment',
    steps: [
      async (lab) => {
        await play(lab, [R, R, D], 'twice');
        await play(lab, [R, R, R, D, D], '= −0.5');
        await play(lab, [R, R, U, U], 'again gives (2, 5)');
      },
      'work',
    ],
  },
  {
    slug: 'y8-14-3-0a-translating-shapes',
    steps: [
      async (lab) => {
        await lab.tap(PUT);
        await says(lab, 'still at the corner');
        for (const name of [...times(R, 4), D, PUT]) await lab.tap(name);
        await says(lab, 'Count the steps again');
        await play(lab, [D, PUT, ...times(R, 4), D, D, PUT], '4 right and 2 down');
        const way = [...times(L, 4), ...times(U, 5), PUT];
        await play(lab, [...way, ...way], 'It does not turn');
        await play(lab, [...times(D, 5), PUT], 'only goes down');
      },
      async (lab) => {
        await play(lab, [...times('Across more', 4), ...times('Up less', 2)], '6 right, 2 down');
        await play(lab, [...times('Across less', 3), ...times('Up more', 3)], '5 left is −5');
      },
      'work',
    ],
  },
  {
    slug: 'y8-14-4-0a-reflecting-shapes',
    steps: [
      async (lab) => {
        for (const name of [...times(R, 5), PUT]) await lab.tap(name);
        await says(lab, 'the same number on the other side');
        await play(lab, [R, PUT, R, R, PUT, R, R, PUT], 'as far from the line');
        await play(lab, [D, D, PUT, D, D, PUT, ...times(D, 6), PUT], 'the corners go down');
        await play(
          lab,
          [R, R, PUT, ...times(L, 4), PUT, ...times(L, 4), PUT],
          'from the left go to the right',
        );
      },
      async (lab) => {
        await play(lab, times('Mirror line more', 3), '5 and 5 steps');
        await play(lab, times('Mirror line less', 3), 'halfway between each corner');
      },
      'work',
    ],
  },
  {
    slug: 'y8-14-4-0b-reflecting-in-y-equals-x',
    steps: [
      async (lab) => {
        for (const name of [D, D, D, PUT]) await lab.tap(name);
        await says(lab, 'straight across the red line');
        await play(lab, [U, R, R, PUT, ...times(R, 3), ...times(D, 3), PUT], 'the numbers swap');
        await play(lab, [PUT, ...times(L, 3), ...times(U, 3), PUT, L, L, U, U, PUT], 'it stays');
        await play(lab, [L, D, PUT, ...times(L, 3), ...times(D, 3), PUT], 'change both signs');
      },
      async (lab) => {
        await lab.tap('P');
        await says(lab, 'in the y-axis');
        await play(lab, ['R'], 'All corners swap');
        await play(lab, ['Q'], '(−1, −5)');
      },
      'work',
    ],
  },
  {
    slug: 'y8-14-5-0a-rotating-shapes',
    steps: [
      async (lab) => {
        for (const name of [L, L, PUT]) await lab.tap(name);
        await says(lab, 'the other direction');
        await play(lab, [R, R, D, D, PUT, L, L, ...times(D, 4), PUT], 'becomes 1 right, 3 down');
        await play(lab, [L, U, PUT, ...times(L, 4), U, U, PUT], '1 left, 3 up');
        await play(
          lab,
          [PUT, ...times(L, 4), PUT, ...times(L, 4), ...times(D, 4), PUT],
          'The centre stays',
        );
      },
      async (lab) => {
        await play(lab, ['P'], '(4, −1)');
        await lab.tap('R');
        await says(lab, 'the other way round');
        await play(lab, ['Q'], 'Count from the cross');
      },
      'work',
    ],
  },
  {
    slug: 'y8-14-5-0b-describing-rotations',
    steps: [
      async (lab) => {
        const [angle, up] = ['Angle more', 'Centre y more'] as const;
        await play(lab, [angle, angle, up], 'A half turn about (0, 1)');
        await play(lab, [angle, 'Centre x less', up, up], 'that stays is the centre');
        await play(lab, [angle, angle, angle, up], '90° anticlockwise');
      },
      async (lab) => {
        await play(
          lab,
          ['The direction', 'Nothing', 'The centre', 'The angle', 'Nothing'],
          'needs no direction',
        );
      },
      'work',
    ],
  },
  {
    slug: 'y8-14-6-0a-enlarging-from-a-centre',
    steps: [
      async (lab) => {
        for (const name of [R, R, U, U, PUT]) await lab.tap(name);
        await says(lab, 'Begin to count at the centre');
        await play(
          lab,
          [L, D, PUT, ...times(R, 3), U, PUT, R, ...times(U, 3), PUT],
          'twice as far',
        );
        await play(lab, [R, R, PUT, ...times(R, 4), ...times(U, 4), PUT], '6 right, 6 up');
        await play(lab, [PUT, L, L, PUT, L, D, D, PUT], '2 × 0 = 0');
      },
      async (lab) => {
        const [grow, stay] = ['× 3', 'It stays the same'] as const;
        await play(lab, [grow, stay, grow, stay, grow], 'angles do not');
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
