// The lesson labs of Learner 8, chapter 15 (Distance, area and volume), played by touch: the
// drawing each lab is built round, then every question with its usual mistakes. The parallelogram
// lab has its own file.
import { expect, test } from '@playwright/test';

import { touchDragTo } from './lab-helpers';
import { openPlainLab, type PlainLab, playPractice, playQuestions } from './plain-lab';

const times = async (lab: PlainLab, name: string, n: number) => {
  for (let i = 0; i < n; i += 1) await lab.tap(name);
};
const says = (lab: PlainLab, words: string) => expect(lab.feedback).toContainText(words);
const next = async (lab: PlainLab) => {
  await lab.fits();
  await lab.page.getByRole('button', { name: /^Next/ }).last().tap();
};
/** The faces of a net: the first one on the drawing, the others with their buttons. */
const faces = async (lab: PlainLab, n: number) => {
  await lab.page.locator('#scene [data-h="A"]').tap();
  for (let i = 1; i < n; i += 1) await lab.tap('ABCDE'[i] ?? '');
};

interface Walk {
  slug: string;
  steps: (((lab: PlainLab) => Promise<void>) | string)[];
}
const S = 'y8-15-';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-miles-and-kilometres`,
    steps: [
      async (lab) => {
        await times(lab, 'One group more', 3);
        await says(lab, '4 × 8 = 32 km');
        await next(lab);
        await times(lab, 'One group more', 3);
        await says(lab, '7 × 5 = 35 miles');
        await next(lab);
        await times(lab, 'One group less', 2);
        await says(lab, '25 miles is 40 km');
        await next(lab);
      },
      'flow',
      'sense',
    ],
  },
  {
    slug: `${S}2-0b-area-of-a-trapezium`,
    steps: [
      async (lab) => {
        await touchDragTo(lab.page, '[data-h="copy"]', '#scene', { x: 0.05, y: 0.5 });
        await says(lab, '8 × 4 = 32 cm²');
        await next(lab);
        await times(lab, 'Slide left', 3);
        await says(lab, '8 × 3 = 24 cm²');
        await next(lab);
        await times(lab, 'Slide left', 1);
        await times(lab, 'Slide right', 1);
        await times(lab, 'Slide left', 3);
        await says(lab, '9 × 4 = 36 cm²');
        await next(lab);
      },
      'steps',
    ],
  },
  {
    slug: `${S}2-0c-trapezium-easy-order-estimates-and-units`,
    steps: [
      async (lab) => {
        await lab.tap('Halve the sum and the height');
        await says(lab, 'You took the half twice');
        await lab.tap('Halve the sum, 9');
        await says(lab, 'you had to use a decimal');
        await lab.tap('Halve at the end');
        await says(lab, 'a big number');
        await lab.tap('Halve the height, 8');
        await says(lab, '9 × 4 = 36');
        await next(lab);
        await lab.tap('Halve the sum, 12');
        await says(lab, '6 × 5 = 30');
        await next(lab);
        await lab.tap('Halve at the end');
        await says(lab, '45 ÷ 2 = 22.5');
        await next(lab);
      },
      'estimate',
      'units',
    ],
  },
  {
    slug: `${S}3-0a-volume-of-a-triangular-prism`,
    steps: [
      async (lab) => {
        await times(lab, 'Longer', 6);
        await says(lab, '6 × 8 = 48');
        await next(lab);
        await times(lab, 'Longer', 2);
        await says(lab, 'twice the volume');
        await next(lab);
        await times(lab, 'Move right', 2);
        await times(lab, 'Move left', 1);
        await says(lab, 'Nothing changes');
        await next(lab);
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-a-missing-length-from-a-volume`,
    steps: [
      async (lab) => {
        await times(lab, 'Longer', 6);
        await says(lab, '90 ÷ 10 = 9 cm');
        await next(lab);
        await times(lab, 'Longer', 4);
        await says(lab, 'the height is 6 cm');
        await next(lab);
        await times(lab, 'Longer', 6);
        await says(lab, 'the base is 8 cm');
        await next(lab);
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0c-compound-prisms-and-equal-volumes`,
    steps: [
      async (lab) => {
        for (const p of ['Rectangle', 'Triangle']) await lab.tap(p);
        await says(lab, '520 cm³');
        await next(lab);
        for (const p of ['Triangle', 'Rectangle']) await lab.tap(p);
        await says(lab, '273 cm³');
        await next(lab);
      },
      'work',
      'same',
    ],
  },
  {
    slug: `${S}4-0a-surface-area-of-a-triangular-prism`,
    steps: [
      async (lab) => {
        await faces(lab, 5);
        await says(lab, '184 cm²');
        await next(lab);
        await faces(lab, 5);
        await says(lab, '216 cm²');
        await next(lab);
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0b-surface-area-of-a-pyramid`,
    steps: [
      async (lab) => {
        await faces(lab, 5);
        await says(lab, '96 cm²');
        await next(lab);
        await faces(lab, 4);
        await says(lab, '112 cm²');
        await next(lab);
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
