import type { FigureKind, FigureOf, Single } from '../schema/index.ts';
import { FigureError } from '../compile/text.ts';

/** What a check works out, to be found in the key. */
export type Worked =
  | { number: number }
  /** Numbers the right option names, in this order when `ordered`. */
  | { numbers: number[]; ordered?: true; turn?: 'clockwise' | 'anticlockwise' }
  /** Words the right option names, in this order. */
  | { words: string[] }
  /** The right option itself, spaces and signs aside. */
  | { text: string }
  /** True of the figure; the key is not named by it. */
  | { fact: true };

export function need<T>(value: T | undefined | null, what: string): T {
  if (value === undefined || value === null)
    throw new FigureError(`The check names ${what}, which is not on the figure`);
  return value;
}
export const refuse = (what: string): never => {
  throw new FigureError(`The check is not true of the figure: ${what}`);
};
export function holds(ok: boolean, what: string): { fact: true } {
  if (!ok) refuse(what);
  return { fact: true };
}
export function only<K extends FigureKind>(f: Single, ...kinds: K[]): FigureOf<K> {
  if (!(kinds as string[]).includes(f.kind))
    throw new FigureError(`This check is for ${kinds.join(' or ')}, not for ${f.kind}`);
  return f as FigureOf<K>;
}
export const sum = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);
/** A number written on a figure: `−3`, `0.15`, `20%`, `3 3/4`. NaN when it is none. */
export function readNumber(text: string): number {
  const t = text
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/,(?=\d{3}\b)/g, '');
  const m = /^(-)?(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
  if (m) return (m[1] ? -1 : 1) * (Number(m[2] ?? 0) + Number(m[3]) / Number(m[4]));
  if (/^-?\d+(\.\d+)?%$/.test(t)) return Number(t.slice(0, -1)) / 100;
  return /^-?(\d+(\.\d+)?|\.\d+)$/.test(t) ? Number(t) : Number.NaN;
}
