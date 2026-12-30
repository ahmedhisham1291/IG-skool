// The lesson labs of Learner 9, chapter 7 (Shapes and measurements), played by touch: the blocks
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
const S = 'y8-7-';
const twice = (name: string) => [name, name];
const UP = 'Bigger unit';
const DOWN = 'Smaller unit';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-the-area-of-a-circle`,
    steps: [
      async (lab) => {
        await play(lab, twice('Cut every slice in two'), 'Nearly a rectangle');
        await play(lab, twice('Cut every slice in two'), 'the area is 36π cm²');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-exact-answers-and-working-backwards`,
    steps: [
      async (lab) => {
        const more = 'Radius 1 cm more';
        await play(lab, [more, more, 'Radius 1 cm less', more, more, more, more], '2 × 7 = 14');
        await play(lab, [more, more, more, more], '6 × 6 = 36');
        await play(lab, [more, more, more, more, more, more], 'only 3 times as big');
      },
      'exact',
      'back',
    ],
  },
  {
    slug: `${S}1-0c-area-of-part-of-a-circle`,
    steps: [
      async (lab) => {
        await lab.tap('The whole circle line');
        await says(lab, 'Only half of the circle line');
        await lab.tap('The radius');
        await says(lab, 'all the way across');
        await play(lab, ['Half the circle line', 'The diameter'], '30.8 cm');
        await lab.tap('The diameter');
        await says(lab, 'no line all the way across');
        const radii = ['The first radius', 'The second radius'];
        await play(lab, ['A quarter of the circle line', ...radii], '28.6 cm');
        await lab.tap('A quarter of the circle line');
        await says(lab, 'the part that is missing');
        await play(lab, ['Three quarters of the circle line', ...radii], '26.8 cm');
      },
      'area',
    ],
  },
  {
    slug: `${S}2-0a-areas-of-compound-shapes`,
    steps: [
      async (lab) => {
        await lab.tap('Take away: Semicircle');
        await says(lab, 'The semicircle is a part of the shape');
        await play(lab, ['Add: Rectangle', 'Add: Semicircle'], '74.1 cm²');
        await lab.tap('Add: Circle');
        await says(lab, 'The circle is a hole');
        await play(lab, ['Take away: Circle', 'Add: Square'], '35.7 cm²');
        await play(lab, ['Add: Rectangle', 'Add: Triangle', 'Take away: Circle'], '71.4 cm²');
      },
      'missing',
    ],
  },
  {
    slug: `${S}2-0b-shaded-areas-in-terms-of-pi`,
    steps: [
      async (lab) => {
        const go = 'Next radius';
        await play(lab, [go, go, go], 'the bracket is always (4 − π)');
        await play(lab, [go, go, go], 'The bracket is (8 − π) now');
      },
      'factor',
    ],
  },
  {
    slug: `${S}3-0a-large-and-small-units`,
    steps: [
      async (lab) => {
        await play(lab, [DOWN, UP, UP, UP], 'a megagram');
        await play(lab, twice(DOWN), 'a microlitre');
        await play(lab, [DOWN, DOWN, DOWN], 'a nanometre');
      },
      'power',
    ],
  },
  {
    slug: `${S}3-0b-converting-large-and-small-units`,
    steps: [
      async (lab) => {
        await play(lab, twice(DOWN), '4 200 000 m');
        await play(lab, twice(UP), '0.045 g');
        await play(lab, twice(DOWN), '30 µm');
      },
      'one',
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
