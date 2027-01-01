// The lesson labs of Level 8, chapters 9 (Sequences and functions) and 10 (Percentages), played by touch: the
// rules, patterns, machines and bars each lab is built round, then every question with its usual mistakes.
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
const NEXT = 'Next pattern';
const WALKS: Walk[] = [
  {
    slug: 'y8-9-1-0a-term-to-term-rules',
    steps: [
      async (lab) => {
        await lab.tap('42');
        await says(lab, 'do not multiply');
        await play(lab, ['13', '19', '25', '31'], '6 more');
        await play(lab, ['6', '18', '54'], 'larger and larger');
        await play(lab, ['6', '2', '−2', '−6'], 'below zero');
      },
      async (lab) => {
        await play(lab, ['Add', 'Multiply', 'Divide', 'Subtract', 'Multiply'], 'Check every step');
      },
      'work',
    ],
  },
  {
    slug: 'y8-9-1-0b-two-step-rules',
    steps: [
      async (lab) => {
        await lab.tap('+ 3');
        await says(lab, 'first × 2');
        await play(
          lab,
          times('× 2;+ 3', 3).flatMap((x) => x.split(';')),
          '4, 11, 25, 53',
        );
        await play(
          lab,
          times('+ 3;× 2', 3).flatMap((x) => x.split(';')),
          'another sequence',
        );
        await play(
          lab,
          times('+ 2;÷ 3', 2).flatMap((x) => x.split(';')),
          '5, 13, 37',
        );
      },
      'work',
    ],
  },
  {
    slug: 'y8-9-2-0a-sequences-from-patterns',
    steps: [
      async (lab) => {
        for (const name of times(NEXT, 3)) await lab.tap(name);
        await lab.tap('+ 4');
        await says(lab, 'shares one side');
        await play(lab, ['+ 3'], '4, 7, 10, 13');
        await play(lab, [...times(NEXT, 4), '+ 2'], '3, 5, 7, 9, 11');
        await play(lab, [...times(NEXT, 4), '21'], '15 + 6 = 21');
      },
      'work',
    ],
  },
  {
    slug: 'y8-9-3-0a-using-the-nth-term',
    steps: [
      async (lab) => {
        await play(lab, times('n 1 more', 5), 'the 7th term');
        await play(lab, times('n 1 more', 5), 'goes down');
        await play(lab, times('n 1 more', 5), 'go up by 0.5');
      },
      'work',
    ],
  },
  {
    slug: 'y8-9-3-0b-finding-the-nth-term',
    steps: [
      async (lab) => {
        const [stepUp, stepDown] = ['Number before n bigger', 'Number before n smaller'] as const;
        const [up, down] = ['Number to add bigger', 'Number to add smaller'] as const;
        await play(lab, [...times(stepUp, 3), ...times(up, 2)], 'Then 6 more');
        await play(lab, [...times(stepUp, 7), ...times(down, 5)], 'too much by 5');
        await play(lab, [...times(stepDown, 8), ...times(up, 4)], 'before the first term');
      },
      'work',
    ],
  },
  {
    slug: 'y8-9-3-0c-is-it-a-term',
    steps: [
      async (lab) => {
        await lab.tap('It is not a term');
        await says(lab, 'it is there');
        await play(lab, [...times('One term on', 6), 'It is term 15'], 'a whole number');
        await lab.tap('It is not a term');
        await says(lab, 'Come closer first');
        await play(
          lab,
          ['Ten terms on', ...times('One term back', 4), 'It is not a term'],
          'between 95 and 101',
        );
        await play(lab, [...times('One term on', 3), 'It is not a term'], 'between 15 and 10');
      },
      'work',
    ],
  },
  {
    slug: 'y8-9-4-0a-function-machines',
    steps: [
      async (lab) => {
        await lab.tap('− 9');
        await says(lab, 'multiplies first');
        await play(lab, ['× 4', '− 9'], '= 19');
        await play(lab, ['− 9', '× 4'], 'The order changes');
        await play(lab, ['÷ 3', '+ 5', '× 2'], 'then 22');
      },
      async (lab) => {
        const [a, b, c] = ['× 3, then + 6', '+ 6, then × 3', '÷ 3, then + 6'] as const;
        await play(lab, [a, b, c, b, a], 'do this first');
      },
      'work',
    ],
  },
  {
    slug: 'y8-9-4-0b-inverse-functions',
    steps: [
      async (lab) => {
        await lab.tap('÷ 5');
        await says(lab, 'Undo it first');
        await play(lab, ['+ 3', '÷ 5'], '= 32');
        await play(lab, ['÷ 2', '+ 6'], '= 10');
        await play(lab, ['− 8', '× 3'], '= 6');
      },
      async (lab) => {
        await play(lab, ['÷ 4', '− 4', '× 4', '+ 4', '÷ 4'], 'belong together');
      },
      'work',
    ],
  },
  {
    slug: 'y8-9-4-0c-finding-the-function',
    steps: [
      async (lab) => {
        const [more, less] = ['Multiplier greater', 'Multiplier smaller'] as const;
        const [up, down] = ['Number to add greater', 'Number to add smaller'] as const;
        await play(lab, [...times(more, 2), ...times(down, 2)], 'goes up by 4');
        await play(lab, [...times(less, 6), down], '9 ÷ 3 = 3');
        await play(lab, [...times(less, 3), ...times(up, 4)], 'Input 0 gives 6');
      },
      'work',
    ],
  },
  {
    slug: 'y8-10-1-0a-percentage-increase-and-decrease',
    steps: [
      async (lab) => {
        await lab.tap('+ 50%: 130');
        await says(lab, 'too much');
        await play(
          lab,
          ['+ 25%: 65', '+ 5%: 13', 'Take the last piece back', '+ 10%: 26'],
          '25% + 10%',
        );
        await play(lab, ['+ 10%: 34', '+ 5%: 17'], '5% is 17');
        await play(lab, ['+ 50%: 75', '+ 10%: 15', ...times('+ 1%: 1.5', 2)], '+ 1%');
      },
      async (lab) => {
        await lab.tap('15');
        await says(lab, 'number of the percentage');
        await play(lab, ['63', '483'], '= 483 m²');
        await play(lab, ['168', '312'], '= 312 m³');
      },
      'work',
    ],
  },
  {
    slug: 'y8-10-1-0b-a-change-as-a-percentage',
    steps: [
      async (lab) => {
        await play(lab, times('New amount greater', 5), '= 20%');
        await play(lab, times('New amount smaller', 4), '= 25%');
        await play(lab, times('New amount greater', 6), 'More than 100%');
      },
      'work',
    ],
  },
  {
    slug: 'y8-10-2-0a-using-a-multiplier',
    steps: [
      async (lab) => {
        await lab.tap('0.12');
        await says(lab, 'keep the 100%');
        await play(lab, ['1.12'], '= 336');
        await play(lab, ['0.82'], '= 205');
        await play(lab, ['1.25', '0.9'], '= 450');
      },
      async (lab) => {
        await play(
          lab,
          ['Up by 7%', 'Down by 70%', 'Down by 7%', 'Up by 70%', 'Down by 70%'],
          'not the same',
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
