// The lesson labs of Level 8, chapter 5 (Angles and constructions), played by touch: the
// angles, arcs and triangles each lab is built round, then every question with its usual mistakes.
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
const KEEP = 'Keep this point';
const DRAW = 'Draw this triangle';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-vertically-opposite-angles`,
    steps: [
      async (lab) => {
        await play(lab, times('Turn up', 7), 'always equal');
        await play(lab, times('Turn down', 3), 'perpendicular');
        await play(lab, times('Turn down', 5), '3 × 45 = 135');
      },
      async (lab) => {
        await lab.tap('143°: straight line');
        await says(lab, 'It is opposite');
        await play(lab, ['37°: vertically opposite', '143°: straight line'], '= 360');
        await play(lab, ['59°: straight line', '52°: vertically opposite'], '= 180');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-angles-and-parallel-lines`,
    steps: [
      async (lab) => {
        await play(lab, times('Turn down', 3), 'a copy of the angles');
        await play(lab, times('Turn down', 4), 'perpendicular to both');
        await play(lab, times('Turn up', 4), 'only two sizes');
      },
      async (lab) => {
        await lab.tap('72°: alternate angles');
        await says(lab, 'another name');
        await play(
          lab,
          ['72°: corresponding angles', '72°: alternate angles'],
          'opposite each other',
        );
        await play(
          lab,
          ['55°: same side, inside', '55°: vertically opposite to y'],
          'Only two sizes',
        );
        await lab.tap('67°: alternate angles');
        await says(lab, 'the angle at A, not at B');
        await play(
          lab,
          ['52°: alternate angles', '67°: alternate angles', '61°: straight line'],
          'This works for every triangle',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-the-exterior-angle-of-a-triangle`,
    steps: [
      async (lab) => {
        await play(lab, times('More: C', 6), '50° + 70° = 120°');
        await play(lab, [...times('More: A', 5), ...times('More: C', 3)], 'isosceles');
        await play(lab, [...times('Less: A', 1), ...times('Less: C', 2)], 'right-angled triangle');
      },
      async (lab) => {
        await lab.tap('69°: triangle');
        await says(lab, 'the angle inside');
        await play(lab, ['111°: the two far angles', '69°: straight line'], '111 + 69 = 180');
        await play(lab, ['57°: 128° − 71°', '52°: straight line'], '71 + 57 = 128');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-the-perpendicular-bisector`,
    steps: [
      async (lab) => {
        await lab.tap(KEEP);
        await says(lab, 'the two distances are different');
        for (const name of ['Right', 'Right', KEEP, KEEP]) await lab.tap(name);
        await says(lab, 'have this point already');
        await play(lab, ['Up', KEEP, 'Down', 'Down', KEEP], 'the perpendicular bisector of AB');
        await play(
          lab,
          ['Right', 'Up', KEEP, 'Right', 'Down', KEEP, 'Right', 'Down', KEEP],
          'makes 90° with AB',
        );
      },
      async (lab) => {
        await lab.tap('Open the compasses to less than half of AB');
        await says(lab, 'do not meet');
        await play(
          lab,
          [
            'Open them to more than half of AB, arcs from A',
            'The same width, arcs from B',
            'Join C and D',
          ],
          'at a right angle',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0b-the-angle-bisector`,
    steps: [
      async (lab) => {
        await play(
          lab,
          ['Left', 'Left', 'Left', KEEP, 'Right', 'Up', KEEP, 'Right', 'Up', KEEP],
          '45° with each arm',
        );
        await play(
          lab,
          [
            'Right',
            'Down',
            KEEP,
            'Left',
            'Left',
            'Down',
            KEEP,
            ...times('Right', 4),
            'Up',
            'Up',
            KEEP,
          ],
          'the bisector of this angle',
        );
      },
      async (lab) => {
        await lab.tap('Arcs from A and C');
        await says(lab, 'only names');
        await play(
          lab,
          [
            'An arc from B that cuts both arms',
            'Arcs with the same width from the two points on the arms',
            'Draw a line from B through the crossing',
          ],
          'two equal angles',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0c-triangles-from-three-sides`,
    steps: [
      async (lab) => {
        const [open, close] = ['Open the compasses', 'Close the compasses'];
        await lab.tap(DRAW);
        await says(lab, 'no corner C');
        await play(lab, [...times(open, 3), DRAW], 'must be more than 3 cm');
        await play(lab, [...times(close, 3), DRAW], 'must be less than 10 cm');
        await play(lab, [...times(close, 7), DRAW], 'all three sides are equal');
      },
      async (lab) => {
        await play(
          lab,
          [
            'Draw the side AB with the ruler',
            'Compasses to 5 cm, arc from A',
            'Compasses to 4 cm, arc from B',
            'Join the crossing with A and B',
          ],
          'Only this triangle fits',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0d-triangles-from-sides-and-angles`,
    steps: [
      async (lab) => {
        await play(
          lab,
          [
            'Draw AB with the ruler',
            '50° at A, with the protractor',
            'Measure 5 cm from A on this line',
            'Join C and B',
          ],
          'only one triangle fits',
        );
        await play(
          lab,
          ['Draw AB with the ruler', '45° at A', '70° at B, on the same side of AB'],
          'meet at C',
        );
      },
      async (lab) => {
        const [sides, angles, three] = [
          'Two sides and the angle between',
          'Two angles and the side between',
          'Three sides',
        ];
        await lab.tap(three);
        await says(lab, 'meet at A');
        await play(lab, [sides, angles, three, sides, angles], 'tells you where');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0e-right-angled-triangles`,
    steps: [
      async (lab) => {
        const open = 'Open the compasses';
        await play(lab, [...times(open, 3), DRAW], 'longer than 4 cm');
        await lab.tap(open);
        await lab.tap(DRAW);
        await says(lab, 'not the one you need');
        await play(lab, [open, DRAW], 'hypotenuse is 5 cm');
        await play(lab, [...times(open, 3), DRAW], 'hypotenuse is 10 cm');
      },
      async (lab) => {
        await play(
          lab,
          [
            'Draw AB = 4 cm',
            'A right angle at A, and a long line up',
            'An arc of 7 cm from B',
            'Join C with A and B',
          ],
          'opposite the right angle',
        );
        await play(
          lab,
          [
            'A wide arc from P that cuts the line twice',
            'Arcs with the same width from the two points',
            'Join P with the crossing',
          ],
          'a right angle with the line',
        );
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
