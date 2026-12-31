// The lesson labs of Learner 9, chapter 5 (Angles), played by touch: the
// polygons, constructions and squares each lab is built round, then every question with its usual mistakes.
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
const S = 'y8-5-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const MORE = 'One side more';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-calculating-angles`,
    steps: [
      async (lab) => {
        await lab.tap('110°: vertically opposite');
        await says(lab, 'side by side on a line');
        await play(lab, ['70°: straight line', '60°: triangle'], 'the exterior angle 110°');
        await play(
          lab,
          ['48°: alternate angles', '67°: triangle'],
          'in the triangle and on the line',
        );
        await play(lab, ['50°: isosceles triangle', '20°: isosceles triangle'], '= 70°');
        await play(lab, ['80°: kite, two equal angles'], 'B and D are equal');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-interior-angles-of-polygons`,
    steps: [
      async (lab) => {
        await play(lab, times(MORE, 3), 'always 2 more');
        await play(lab, times(MORE, 3), '8 triangles');
        await play(lab, times(MORE, 3), '8 equal angles');
      },
      async (lab) => {
        await lab.tap('hexagon 120°');
        await says(lab, 'Only 90° are open');
        await play(lab, ['square 90°'], 'cover a floor together');
        await lab.tap('hexagon 120°');
        await lab.tap('Take one away');
        await play(lab, times('triangle 60°', 3), '= 360');
        await play(lab, ['square 90°', 'square 90°', 'triangle 60°'], 'must make 360°');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-exterior-angles-of-polygons`,
    steps: [
      async (lab) => {
        await play(lab, times(MORE, 4), '8 × 45° = 360°');
        await play(lab, times(MORE, 5), '360 ÷ 24 = 15');
        await play(lab, times(MORE, 4), '360 ÷ 30 = 12');
      },
      async (lab) => {
        await lab.tap('95°: like the one opposite');
        await says(lab, 'not a parallelogram');
        await play(lab, ['80°: all together 360°'], '= 360');
        await play(lab, ['60°: all together 360°'], 'always 360°');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-constructing-60-and-30`,
    steps: [
      async (lab) => {
        await lab.tap('Measure 60° with a protractor.');
        await says(lab, 'Only the ruler and the compasses');
        await play(
          lab,
          [
            'Open the compasses to AB. Arc from A.',
            'The same opening. Arc from B.',
            'Join A to C.',
          ],
          'an equilateral triangle',
        );
        await play(
          lab,
          [
            'Arc from A that cuts both arms.',
            'The same opening from both crossings.',
            'Join A to the new crossing.',
          ],
          '60° ÷ 2 = 30°',
        );
        await play(lab, ['Opening AB. Arcs from A and from C.', 'Join A to D.'], '60° + 60°');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0b-constructing-45`,
    steps: [
      async (lab) => {
        await lab.tap('Less than half of LR. Arcs from L and R.');
        await says(lab, 'the arcs do not meet');
        await play(
          lab,
          [
            'More than half of LR. Arcs from L and R.',
            'Join the two crossings.',
            'Arc from the middle that cuts both arms.',
            'The same opening from both crossings.',
            'Join the middle to the new crossing.',
          ],
          'half of it: 45°',
        );
        await play(
          lab,
          ['Arc from A that cuts both arms.', 'Join the two crossings.'],
          'An isosceles triangle',
        );
        await play(
          lab,
          [
            'Arc from A that cuts both arms.',
            'The same opening from both crossings.',
            'Join A to the new crossing.',
          ],
          '= 22.5°',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0c-regular-polygons-in-a-circle`,
    steps: [
      async (lab) => {
        await lab.tap('Open to the diameter. Arcs from A.');
        await says(lab, 'only the point opposite');
        await play(
          lab,
          [
            'Keep the radius. Arcs from A on the circle.',
            'The same opening from the new points.',
            'Join the points in order.',
          ],
          'as long as the radius',
        );
        await play(
          lab,
          ['Construct the perpendicular bisector of AC.', 'Join A, B, C and D.'],
          'Four equal angles',
        );
        await play(
          lab,
          ['Bisect the right angles at the centre.', 'Join all eight points.'],
          '360° ÷ 8 = 45°',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0a-finding-the-hypotenuse`,
    steps: [
      async (lab) => {
        await lab.tap('16 − 9');
        await says(lab, 'the largest square: add');
        await lab.tap('16 + 9');
        await lab.tap('12.5');
        await says(lab, 'not half of the area');
        await play(lab, ['5'], '5 × 5 = 25');
        await play(lab, ['25 + 144', '13'], 'the straight way is shorter');
        await play(lab, ['64 + 36', '10'], 'two times as large');
      },
      'work',
    ],
  },
  {
    slug: `${S}5-0b-finding-a-shorter-side`,
    steps: [
      async (lab) => {
        await lab.tap('169 + 25');
        await says(lab, 'The largest square is given already');
        await play(lab, ['169 − 25', '12'], '12 × 12 = 144');
        await play(lab, ['100 − 64', '6'], 'shorter than the hypotenuse');
        await play(lab, ['289 − 225', '8'], '= 64');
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
