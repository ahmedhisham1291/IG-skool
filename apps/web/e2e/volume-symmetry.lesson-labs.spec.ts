// The lesson labs of Learner 9, chapter 14 (Volume, surface area and symmetry), played by touch: the solids and nets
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
const S = 'y8-14-';
/** The same button some times. */
const times = (name: string, n: number) => Array.from({ length: n }, () => name);
const WALKS: Walk[] = [
  {
    slug: `${S}1-0a-volume-of-any-prism`,
    steps: [
      async (lab) => {
        await lab.tap('(3 + 7) × 4 = 40');
        await says(lab, 'The half is missing');
        await play(lab, ['½ × (3 + 7) × 4 = 20', ...times('One slice more', 6)], '120 cm³');
        await lab.tap('6 × 2 + 2 × 5 = 22');
        await says(lab, 'counted twice');
        await play(
          lab,
          ['6 × 2 + 2 × 3 = 18', 'One slice more', 'One slice less', ...times('One slice more', 5)],
          '90 ÷ 18 = 5 slices',
        );
        await play(lab, ['½ × 6 × 4 = 12', ...times('One slice more', 10)], '12 × 10 = 120');
      },
      'work',
    ],
  },
  {
    slug: `${S}1-0b-volume-of-a-cylinder`,
    steps: [
      async (lab) => {
        await play(lab, ['Radius more', 'Radius less', ...times('Radius more', 2)], '45π');
        await play(lab, times('Radius more', 2), '2² = 4');
        await play(lab, times('Height more', 4), 'counts only once');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0a-surface-area-of-a-cylinder`,
    steps: [
      async (lab) => {
        await lab.tap('6 cm');
        await says(lab, 'only the diameter');
        await play(lab, ['π × 6 = 6π cm', '6π × 8 = 48π cm²', '2 × π × 3² = 18π cm²'], '207.3 cm²');
        await lab.tap('10π × 4 = 40π cm²');
        await lab.tap('2 × π × 5² = 50π cm²');
        await says(lab, 'There is no lid');
        await play(lab, ['π × 5² = 25π cm²'], '204.2 cm²');
        await play(lab, ['None', '8π × 10 = 80π cm²'], '251.3 cm²');
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0b-surface-area-of-a-triangular-prism`,
    steps: [
      async (lab) => {
        await lab.tap('8 + 6 = 14 cm');
        await says(lab, 'shorter than that');
        await play(
          lab,
          ['√(8² + 6²) = 10 cm', '(8 + 6 + 10) × 10 = 240 cm²', '2 × ½ × 8 × 6 = 48 cm²'],
          '288 cm²',
        );
        await play(
          lab,
          ['√(13² − 5²) = 12 cm', '(5 + 12 + 13) × 8 = 240 cm²', '2 × ½ × 5 × 12 = 60 cm²'],
          '300 cm²',
        );
        await play(
          lab,
          ['√(10² − 8²) = 6 cm', '(16 + 10 + 10) × 9 = 324 cm²', '2 × ½ × 16 × 6 = 96 cm²'],
          '420 cm²',
        );
      },
      'work',
    ],
  },
  {
    slug: `${S}2-0c-surface-area-of-a-pyramid`,
    steps: [
      async (lab) => {
        await lab.tap('12 cm');
        await says(lab, 'straight up');
        await play(
          lab,
          ['√(12² + 5²) = 13 cm', '4 × ½ × 10 × 13 = 260 cm²', '10 × 10 = 100 cm²'],
          '360 cm²',
        );
        await play(lab, ['√(5² − 3²) = 4 cm', '36 + 4 × 12 = 84 cm²'], '3, 4, 5');
        await play(lab, ['4', '4 × ½ × 8 × 6.9 = 110.4 cm²'], 'tetrahedron');
      },
      'work',
    ],
  },
  {
    slug: `${S}3-0a-planes-of-symmetry`,
    steps: [
      async (lab) => {
        await lab.tap('Yes');
        await lab.tap('Yes');
        await says(lab, 'not mirror images');
        await play(lab, ['No', 'Yes', 'Yes'], 'has 3 planes');
        await lab.tap('No');
        await says(lab, 'the diagonal is a mirror line');
        await play(lab, ['Yes', 'Yes', 'No', 'Yes', 'Yes', 'Yes'], '5 planes');
        await play(lab, ['Yes', 'No', 'Yes'], '2 planes');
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
