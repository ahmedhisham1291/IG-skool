// The lesson labs of Level 9, chapter 11 (Ratio and proportion), played by touch: the
// blocks, pairs and rectangles each lab is built round, then every question with its usual mistakes.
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
const FILL = 'More in each block';
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-using-ratios`,
    steps: [
      async (lab) => {
        await lab.tap('Only the 5 parts of Ziad');
        await says(lab, 'share all of the shells');
        await play(lab, ['All 9 parts', ...times(FILL, 6)], 'Hana gets 24');
        await play(lab, ['The 3 parts of small buses', ...times(FILL, 4)], '28 large buses');
        await play(lab, ['The 3 parts that pine has more', ...times(FILL, 6)], '48 pine trees');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-direct-proportion`,
    steps: [
      async (lab) => {
        await play(lab, ['× 2', 'One step back', '÷ 3', '× 5'], 'go through 2');
        await play(lab, ['÷ 4', '× 7'], 'The way goes through 2 m');
        await play(lab, ['÷ 3', '× 8'], '120 bottles in 8 minutes');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-inverse-proportion`,
    steps: [
      async (lab) => {
        await play(lab, times('More', 5), 'half of the time');
        await play(lab, ['Less'], 'Fewer taps need longer');
        await play(lab, times('More', 2), 'the size of the file');
      },
      async (lab) => {
        const [direct, inverse, neither] = ['Direct', 'Inverse', 'Neither'];
        await lab.tap(inverse);
        await says(lab, 'two times the mass');
        await play(lab, [direct, inverse, neither, inverse, direct], 'what happens to the second');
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
