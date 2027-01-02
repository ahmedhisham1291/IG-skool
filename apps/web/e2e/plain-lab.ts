// How a child plays a plain lab (docs/adr/0156): one task, one drawing, a number pad, Check. Every
// view is checked on the way: no small control, no sideways scroll, no console message.
import { runInNewContext } from 'node:vm';

import { expect, type Page } from '@playwright/test';

import { LAB_PAGES } from '../src/features/labs/model/pages.generated';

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

/** The same lab opened again with every question but the first finished before (docs/adr/0199). */
async function resumes(page: Page, lab: Lab, total: number) {
  const tasks = `0${'1'.repeat(total - 1)}`;
  await page.addInitScript((was) => Object.assign(window, { LAB_TASKS: was }), tasks);
  await page.reload();
  await expect(page.locator('.tab[data-tab="practice"]')).toHaveAttribute('aria-selected', 'true');
  expect(JSON.parse((await lab.messages()).at(-1) ?? '{}')).toEqual({
    type: 'lab-progress',
    done: total - 1,
    total,
    tasks,
  });
  await expect(page.locator('#feedback')).toBeEmpty();
  const picks = page.locator('#pick button');
  await expect(picks).toHaveCount(total);
  for (let i = 1; i < total; i += 1) {
    await picks.nth(i).tap();
    await expect(page.locator('#feedback')).toContainText('Correct.');
    await expect(page.getByRole('button', { name: 'Check', exact: true })).toHaveCount(0);
    for (const slot of await page.locator('.slot').allTextContents()) expect(slot).not.toBe('?');
  }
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
      const last = JSON.parse(sent.at(-1) ?? '{}') as { tasks?: string };
      expect(last).toMatchObject({ type: 'lab-progress', done, total: done });
      // A lab of `Lab.run` also says which questions: it goes on where the child stopped.
      if (last.tasks !== undefined) {
        expect(last.tasks).toBe('1'.repeat(done));
        await resumes(page, lab, done);
      }
      expect(lab.problems).toEqual([]);
    },
  };
}

/* ---- The questions of a lab made with the plain kit, read from its own data ---- */
type Part = string | number | { v: number; up?: number; low?: number };
interface Question {
  q: string;
  parts?: Part[];
  any?: boolean;
  options?: string[];
  range?: [number, number];
  a?: number | (string | number)[];
  why?: [number[], string][] | string[] | Record<string, string>;
}

export function questionsOf(slug: string, name: string): Question[] {
  const found = /Kit\.data\((\{[\s\S]*?\})\);\n/.exec(LAB_PAGES[slug] ?? '');
  if (!found) throw new Error(`${slug} has no data`);
  const data = runInNewContext(`(${found[1]})`) as Record<string, Question[]>;
  return data[name] ?? [];
}

/** A text as the page shows it: a power without its signs, a fraction as its two numbers. */
const shown = (text: string) =>
  text
    .replace(/\([^()\n]{1,18}\)/g, (t) => t.replace(/ /g, '\u00a0'))
    .replace(/(^|[^×÷] )([−\d.]*\d) ([×÷]) ([−\d.]*\d)(?![\d.]*\d| [×÷])/g, '$1$2\u00a0$3\u00a0$4')
    .replace(/\) = (?=[\d[])/g, ')\u00a0=\u00a0')
    .replace(/(\*[a-zA-Z]+\*) = (?=[−\d*])/g, '$1\u00a0=\u00a0')
    .replace(/(\*[a-z]+\*[²³]?) ([+−]) (?=\d)/g, '$1\u00a0$2\u00a0')
    .replace(/(\d|\*[a-z]+\*) ([+−]) (?=\d*\*[a-z]+\*)/g, '$1\u00a0$2\u00a0')
    .replace(/\^\{([^{}]*)\}/g, '$1')
    .replace(/\[\[([^[\]/]*)\/([^[\]]*)\]\]/g, '$1$2')
    .replace(/\{\{([^{}|]*)\|([^{}]*)\}\}/g, '$1$2')
    .replace(/\*([a-zA-Z]+)\*/g, '$1')
    .replaceAll('\u0307', '')
    .replace(/(\d) (?=(?:mm|cm|m|km|g|kg|s|L|mL)(?![a-z]))/g, '$1\u00a0')
    .replace(/ ([<>≤≥]) /g, '\u00a0$1\u00a0')
    .replace(/(\([−\d.]+), (?=[−\d.]+\))/g, '$1,\u00a0')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
    .replace(/(\d) : (?=[\da-z])/g, '$1\u00a0:\u00a0');

/** Types values into the gaps and presses Check. */
async function fill(lab: PlainLab, values: number[]) {
  const slots = lab.page.locator('.slot');
  for (const [i, v] of values.entries()) {
    if (values.length > 1) await slots.nth(i).tap();
    while ((await slots.nth(i).textContent()) !== '?') await lab.tap('Delete');
    // 0.000001 is typed in full, not as 1e-6.
    const typed = String(v).includes('e') ? v.toFixed(20).replace(/0+$/, '') : String(v);
    for (const c of typed) {
      await lab.tap({ '.': 'Decimal point', '-': 'Minus' }[c] ?? c);
    }
  }
  await lab.tap('Check');
}

/** Plays a list of questions: the hint, every usual mistake with its reason, the right answer. */
export async function playQuestions(lab: PlainLab, slug: string, name: string, next: string) {
  const list = questionsOf(slug, name);
  expect(list.length).toBeGreaterThan(1);
  for (const [i, q] of list.entries()) {
    await expect(lab.page.locator('#task .q')).toHaveText(shown(q.q));
    await lab.fits();
    await lab.tap('Hint');
    await expect(lab.feedback).not.toBeEmpty();
    if (q.parts) {
      for (const [values, reason] of (q.why ?? []) as [number[], string][]) {
        await fill(lab, values);
        await expect(lab.feedback).toHaveText(shown(reason));
      }
      const right = q.parts.flatMap((p) =>
        typeof p === 'string' ? [] : [typeof p === 'number' ? p : p.v],
      );
      await fill(lab, q.any ? right.reverse() : right);
    } else if (Array.isArray(q.a)) {
      const texts =
        q.options ??
        Array.from({ length: (q.range?.[1] ?? 0) - (q.range?.[0] ?? 0) + 1 }, (_, k) =>
          String(k + (q.range?.[0] ?? 0)),
        );
      const tile = (t: string) => lab.page.locator('#boards .tile').nth(texts.indexOf(t));
      for (const [t, reason] of Object.entries((q.why ?? {}) as Record<string, string>)) {
        await tile(t).tap();
        await lab.tap('Check');
        await expect(lab.feedback).toHaveText(shown(reason));
        await tile(t).tap();
      }
      for (const [k, t] of q.a.entries()) {
        await tile(String(t)).tap();
        if (k === q.a.length - 2) {
          await lab.tap('Check');
          await expect(lab.feedback).toContainText('One is missing');
        }
      }
      await lab.tap('Check');
    } else {
      const why = (q.why ?? []) as string[];
      const option = lab.page.locator('#act .option');
      for (const [k, reason] of why.entries()) {
        if (k === q.a) continue;
        await option.nth(k).tap();
        await expect(lab.feedback).toHaveText(shown(reason));
      }
      await option.nth(q.a ?? 0).tap();
    }
    await expect(lab.feedback).toContainText('Correct.');
    await lab.fits();
    if (i < list.length - 1) await lab.tap(next);
  }
}

/** The practice of a lab to its end, with the progress it reports. */
export async function playPractice(lab: PlainLab, slug: string) {
  await lab.step('practice');
  await playQuestions(lab, slug, 'practice', 'Next question');
  const all = questionsOf(slug, 'practice').length;
  await expect(lab.feedback).toContainText(`All ${all} done`);
  await lab.ends(all);
}
