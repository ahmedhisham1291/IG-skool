// How a child plays a plain lab (docs/adr/0156): one task, one drawing, a number pad, Check. Every
// view is checked on the way: no small control, no sideways scroll, no console message.
import { expect, type Page } from '@playwright/test';

import { type Lab, openLab, smallTargets } from './lab-helpers';

export interface PlainLab {
  page: Page;
  feedback: ReturnType<Page['locator']>;
  tap: (name: string) => Promise<void>;
  step: (tab: string) => Promise<void>;
  /** Types an answer on the pad and presses Check, then expects these words. */
  answer: (value: number | string, says: string | RegExp) => Promise<void>;
  /** The view fits: call it on every new view. */
  fits: () => Promise<void>;
  /** The lab reported this progress, and nothing went wrong on the way. */
  ends: (done: number) => Promise<void>;
}

export async function openPlainLab(page: Page, slug: string): Promise<PlainLab> {
  const lab: Lab = await openLab(page, slug);
  const feedback = page.locator('#feedback');
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first();
  const tap = async (name: string) => {
    await button(name).tap();
  };
  const fits = async () => {
    expect(await smallTargets(page)).toEqual([]);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over).toBeLessThanOrEqual(0);
  };
  await expect(page.locator('#task')).not.toBeEmpty();
  await fits();
  return {
    page,
    feedback,
    tap,
    fits,
    step: async (tab) => {
      await page.locator(`.tab[data-tab="${tab}"]`).tap();
      await fits();
    },
    answer: async (value, says) => {
      const out = page.locator('.screen output');
      while ((await out.textContent()) !== '?') await tap('Delete');
      for (const c of String(value)) {
        await tap({ '.': 'Decimal point', '−': 'Minus', '-': 'Minus' }[c] ?? c);
      }
      await tap('Check');
      await expect(feedback).toContainText(says);
      await fits();
    },
    ends: async (done) => {
      const sent = await lab.messages();
      expect(JSON.parse(sent.at(-1) ?? '{}')).toEqual({ type: 'lab-progress', done, total: done });
      expect(lab.problems).toEqual([]);
    },
  };
}
