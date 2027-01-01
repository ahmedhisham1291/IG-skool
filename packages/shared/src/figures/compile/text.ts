// What a label says: the measure, a typed number that must agree with it, or a letter for an unknown.
import { num } from '../scene.ts';

/** A figure that cannot be compiled; the message is for the author of the pack. */
export class FigureError extends Error {}

export const rounded = (v: number, decimals: number) =>
  Math.round(v * 10 ** decimals) / 10 ** decimals;
/** `12.5 cm`: the number as the books print it, with its unit. */
export const withUnit = (v: number, unit: string | undefined, decimals = 2) =>
  `${num(rounded(v, decimals))}${unit ? ` ${unit}` : ''}`;
export const degrees = (v: number) => `${num(rounded(v, 1))}°`;

const NUMBER = /^[-−]?(\d+(?:\.(\d+))?)(?:\s*(?:°|%|mm|cm|m|km))?$/;
/** A number typed on a figure, with its decimals; null when the text is not a number. */
export function typedNumber(text: string): { value: number; decimals: number } | null {
  const m = NUMBER.exec(text.trim());
  if (!m) return null;
  const sign = /^[-−]/.test(text.trim()) ? -1 : 1;
  return { value: sign * Number(m[1]), decimals: m[2]?.length ?? 0 };
}

export interface Read {
  text: string;
  /** The text is a letter (or an expression in one): the kid works this measure out. */
  unknown: boolean;
}
const LENGTH = /(mm|cm|km|m)$/;
const IN_MM: Record<string, number> = { mm: 1, cm: 10, m: 1000, km: 1_000_000 };
/** `value` in the unit that `typed` names: `45 mm` on a figure in cm is its 4.5. */
function inUnitOf(typed: string, value: number, measured: string): number {
  const from = IN_MM[LENGTH.exec(measured)?.[1] ?? ''];
  const to = IN_MM[LENGTH.exec(typed.trim())?.[1] ?? ''];
  return from && to ? (value * from) / to : value;
}
/** The label of a measure `value`: its own text checked, or the measure written out. */
export function readLabel(
  typed: string | true | undefined,
  value: number,
  measured: string,
  what: string,
): Read {
  if (typed === undefined || typed === true) return { text: measured, unknown: false };
  const number = typedNumber(typed);
  if (!number) {
    if (!/\p{L}/u.test(typed))
      throw new FigureError(`${what}: "${typed}" is neither a letter nor a number`);
    return { text: typed, unknown: true };
  }
  if (Math.abs(rounded(inUnitOf(typed, value, measured), number.decimals) - number.value) > 1e-9)
    throw new FigureError(`${what} says "${typed}", but the figure's own numbers give ${measured}`);
  return { text: typed, unknown: false };
}
