// The lesson labs of Level 8, chapter 8 (Shapes and symmetry), played by touch: the
// folds, circles and solids each lab is built round, then every question with its usual mistakes.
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
const [LEFT, RIGHT, FOLD, STOP] = [
  'Turn the line to the left',
  'Turn the line to the right',
  'Fold here',
  'There are no more lines',
];
/** The squares of a view, row by row: "110/010". */
const squares = (view: string) =>
  view
    .split('/')
    .flatMap((row, i) =>
      [...row].flatMap((x, k) => (x === '1' ? [`Row ${i + 1}, square ${k + 1}`] : [])),
    );
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-symmetry-of-regular-polygons`,
    steps: [
      async (lab) => {
        await lab.tap(FOLD);
        await says(lab, 'do not fit');
        await lab.tap(STOP);
        await says(lab, 'at least one more line');
        await play(lab, [LEFT, FOLD, LEFT, LEFT, FOLD, LEFT, LEFT, FOLD, STOP], 'three lines');
        await play(
          lab,
          [
            LEFT,
            FOLD,
            ...times(LEFT, 2),
            FOLD,
            ...times(LEFT, 2),
            FOLD,
            ...times(LEFT, 2),
            FOLD,
            ...times(LEFT, 2),
            FOLD,
            STOP,
          ],
          'five lines',
        );
        await lab.tap(FOLD);
        await says(lab, 'do not fit');
        await play(lab, [RIGHT, FOLD, LEFT, LEFT, FOLD, STOP], 'Only two lines');
        await play(lab, [STOP], 'None at all');
      },
      async (lab) => {
        await play(lab, times('Turn by 30°', 12), 'Order 6');
        await play(lab, times('Turn by 90°', 4), 'Order 2');
        await play(lab, times('Turn by 90°', 4), 'Order 1');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-properties-of-quadrilaterals`,
    steps: [
      async (lab) => {
        await play(lab, times('Angle 10° more', 3), 'all four are right angles');
        await play(lab, [...times('Long side shorter', 2), 'Angle 10° less'], 'no right angle');
        await play(lab, ['Long side shorter', ...times('Angle 10° less', 2)], 'all four names');
      },
      async (lab) => {
        const [none, one, two] = ['No pair', 'Exactly one pair', 'Two pairs'] as const;
        await play(lab, [one, two, none, two, one], 'belongs to the parallelograms');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0c-the-family-of-quadrilaterals`,
    steps: [
      async (lab) => {
        await lab.tap('rectangle');
        await says(lab, 'do not know the angles yet');
        await play(lab, ['parallelogram', 'rectangle', 'square'], 'below the rhombus');
        await play(lab, ['parallelogram', 'rhombus', 'rhombus'], 'stays a rhombus');
        await play(lab, ['trapezium'], 'nothing leads to the square');
      },
      async (lab) => {
        const [always, sometimes, never] = ['Always', 'Sometimes', 'Never'] as const;
        await play(lab, [always, sometimes, never, sometimes, always], 'Going up: sometimes');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-parts-of-a-circle-and-pi`,
    steps: [
      async (lab) => {
        await lab.tap('Diameter');
        await says(lab, 'half of the way');
        await play(lab, ['Radius', 'Chord', 'Arc', 'Diameter', 'Circumference'], 'are curved');
      },
      async (lab) => {
        await play(lab, times('Roll on', 8), 'a little more');
        await play(lab, times('Roll on', 8), 'We call it π');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-the-circumference-formula`,
    steps: [
      async (lab) => {
        await play(lab, times('Diameter 1 cm more', 6), 'is the diameter');
        await play(lab, times('Radius 1 cm more', 3), '2 × 13');
        await play(lab, times('Radius 1 cm more', 4), '2 × 15 = 30');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0c-diameter-from-circumference`,
    steps: [
      async (lab) => {
        await play(lab, times('Diameter greater', 3), '÷ 3.14 = 11');
        await play(lab, times('Diameter greater', 2), 'then halve');
        await play(lab, times('Diameter greater', 3), '= 7.5');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0d-perimeter-of-part-of-a-circle`,
    steps: [
      async (lab) => {
        await lab.tap('The radius');
        await says(lab, 'all the way across');
        await play(lab, ['Half the circumference', 'The diameter'], 'the straight edge');
        await play(
          lab,
          ['A quarter of the circumference', 'The bottom radius', 'The other radius'],
          'two straight edges',
        );
        await play(
          lab,
          ['Three quarters of the circumference', 'The first radius', 'The second radius'],
          'are 3π',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-faces-edges-and-vertices`,
    steps: [
      async (lab) => {
        await play(lab, times('One side more', 4), '7 between them');
        await play(lab, times('One side more', 2), 'and the tip');
        await play(lab, times('One side more', 3), '8 sides');
        await play(lab, times('One side more', 3), 'up to the tip');
      },
      async (lab) => {
        const [face, edge, vertex, none] = ['Face', 'Edge', 'Vertex', 'None of these'] as const;
        await play(lab, [edge, face, vertex, none, vertex], 'Faces are flat');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-plans-and-elevations`,
    steps: [
      async (lab) => {
        await lab.tap('Row 2, square 1');
        await lab.tap('Check');
        await says(lab, 'is empty in this view');
        await play(
          lab,
          ['Row 2, square 1', ...squares('111/010'), 'Check'],
          'One square for each tower',
        );
        await play(lab, [...squares('10/11/11'), 'Check'], 'only the highest tower');
        await play(lab, [...squares('10/11'), 'Check'], 'on your left');
      },
      async (lab) => {
        await play(
          lab,
          ['A square with its two diagonals', 'A triangle', 'A triangle'],
          'always flat',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0c-views-to-scale`,
    steps: [
      async (lab) => {
        await play(lab, [...times('More across', 4), ...times('More up', 4)], '8 ÷ 2 = 4');
        await play(lab, [...times('More across', 4), 'More up'], '45 ÷ 30 = 1.5');
        await play(lab, [...times('Less across', 3), ...times('More up', 5)], '14 ÷ 4 = 3.5');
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
