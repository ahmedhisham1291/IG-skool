// The lesson labs of Level 9, chapter 10 (Graphs), played by touch: the
// pairs, lines and curves each lab is built round, then every question with its usual mistakes.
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
const S = 'y8-10-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
/** Moves a point from one height to the next ones and puts it down each time. */
const heights = (list: number[]) =>
  list.flatMap((y, i) => {
    const by = y - (list[i - 1] ?? 0);
    return [...times(by > 0 ? 'Point higher' : 'Point lower', Math.abs(by)), 'Put the point here'];
  });
const RIDE = 'On along the graph';
const HERE = 'It is here';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-functions-with-two-unknowns`,
    steps: [
      async (lab) => {
        const more = (name: string, n: number) => times(`One more: ${name}`, n);
        const less = (name: string, n: number) => times(`One less: ${name}`, n);
        const keep = 'Keep this pair';
        await lab.tap(keep);
        await says(lab, 'This pair makes 0');
        for (const name of [...more('Pens', 13), keep, keep]) await lab.tap(name);
        await says(lab, 'You have this pair already');
        await play(
          lab,
          [
            ...less('Pens', 5),
            ...more('Books', 3),
            keep,
            ...less('Pens', 5),
            ...more('Books', 3),
            keep,
          ],
          '5 pens fewer',
        );
        await play(
          lab,
          [
            ...more('Small trays', 10),
            ...more('Large trays', 1),
            keep,
            ...less('Small trays', 8),
            ...more('Large trays', 5),
            keep,
          ],
          '5 large ones',
        );
        await play(
          lab,
          [...more('x', 9), ...more('y', 2), keep, ...less('x', 7), ...more('y', 3), keep],
          'goes up by 3',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-lines-from-two-intercepts`,
    steps: [
      async (lab) => {
        const cross = 'The line crosses here';
        await lab.tap(cross);
        await says(lab, 'Here the left side is 0');
        await play(
          lab,
          [...times('Right', 3), cross, ...times('Up', 8), cross],
          'Two points, one line',
        );
        await play(
          lab,
          [...times('Right', 2), cross, ...times('Down', 5), cross],
          'crosses at (0, −5)',
        );
        await play(lab, [...times('Left', 6), cross, ...times('Up', 3), cross], 'and (0, 3)');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-plotting-curves`,
    steps: [
      async (lab) => {
        await lab.tap('Put the point here');
        await says(lab, 'too low');
        await play(lab, heights([3, -2, -5, -6, -5, -2, 3]), 'the mirror');
        await play(lab, heights([5, 2, 1, 2, 5]), '1 higher');
        await play(lab, heights([-5, 0, 3, 4, 3, 0, -5]), 'upside down');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-rearranging-to-y-mx-c`,
    steps: [
      async (lab) => {
        await lab.tap('Subtract 9');
        await says(lab, 'still stands next to');
        await play(lab, ['Subtract 4x'], 'Gradient −4');
        await play(lab, ['Divide every term by 3'], 'The 12 is divided too');
        await play(lab, ['Subtract 2x', 'Divide every term by 5'], 'can be a fraction');
        await play(lab, ['Subtract 6x', 'Divide every term by −2'], 'changes every sign');
      },
      async (lab) => {
        const [up, down] = ['Gradient 5', 'Gradient −5'];
        await lab.tap(down);
        await says(lab, 'becomes 5x');
        await play(lab, [up, down, up, down, up], 'are parallel');
      },
      'work',
    ],
  },
  {
    slug: `${S}4-0a-where-two-lines-cross`,
    steps: [
      async (lab) => {
        await lab.tap(HERE);
        await says(lab, 'heights are different');
        await play(lab, [...times(RIDE, 3), HERE], 'The crossing is (2, 3)');
        await play(lab, [...times(RIDE, 4), HERE], 'both are 12 cm');
        await play(lab, [...times(RIDE, 5), HERE], 'both have 18 dollars');
      },
      'work',
      'real',
    ],
  },
  {
    slug: `${S}4-0b-speed-time-graphs`,
    steps: [
      async (lab) => {
        await lab.tap('It rides up a hill');
        await says(lab, 'shows the speed');
        await play(lab, ['It gets faster'], 'in 10 seconds');
        await play(lab, ['It rides at a constant speed'], 'It still moves');
        await play(lab, ['It gets slower and stops'], 'to 0 in 10 seconds');
        await play(lab, ['It stands still'], 'the speed is 0');
      },
      async (lab) => {
        await play(lab, [...times(RIDE, 3), HERE], 'After 6 seconds');
        await lab.tap(HERE);
        await says(lab, 'last place');
        await play(lab, [...times(RIDE, 9), HERE], 'At 28 seconds');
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
