// An equal amount in another unit of the same kind (docs/adr/0148): `45 mg` for 0.045 g. One table
// says what each unit is worth, as an exact fraction. The key is rewritten in the unit the pupil
// typed and marked again, so every other rule (sums, forms, tolerances) holds as it is.

import { parseDecimal } from './numbers.ts';
import type { ExactKey, NumericKey } from './schemas.ts';
import { cleanMathText, normaliseUnit, splitTrailingUnit } from './text.ts';

/** A size in the base unit of its kind, `n/d`. */
type Size = readonly [n: number, d: number];
interface Unit {
  name: string;
  kind: string;
  size: Size;
}

/** The SI prefixes by symbol; the capital says which is meant (units.ts). */
const PREFIXES: Record<string, Size> = {
  n: [1, 1e9],
  μ: [1, 1e6],
  m: [1, 1e3],
  c: [1, 100],
  d: [1, 10],
  '': [1, 1],
  h: [100, 1],
  k: [1e3, 1],
  M: [1e6, 1],
  G: [1e9, 1],
  T: [1e12, 1],
};

const UNITS = new Map<string, Unit>();
const add = (name: string, kind: string, n: number, d = 1) =>
  UNITS.set(name, { name, kind, size: [n, d] });

for (const [prefix, [n, d]] of Object.entries(PREFIXES)) {
  add(`${prefix}m`, 'length', n, d);
  add(`${prefix}g`, 'mass', n, d);
  add(`${prefix}l`, 'volume', n, d); // in litres
}
for (const prefix of ['m', 'c', 'd', '', 'k']) {
  const [n, d] = PREFIXES[prefix] as Size;
  add(`${prefix}m^2`, 'area', n ** 2, d ** 2);
  add(`${prefix}m^3`, 'volume', n ** 3 * 1000, d ** 3); // 1 m³ is 1000 litres
}
add('t', 'mass', 1e6);
add('s', 'time', 1);
add('min', 'time', 60);
add('h', 'time', 3600);
add('day', 'time', 86_400);
add('m/s', 'speed', 1);
add('km/h', 'speed', 1000, 3600);
// Bytes go by 1024, as the course teaches them.
['B', 'kB', 'MB', 'GB', 'TB'].forEach((name, i) => add(name, 'data', 1024 ** i));

/** The units of a kind, by the names `normaliseUnit` gives them. */
export function unitsOfKind(kind: string): string[] {
  return [...UNITS.values()].filter((unit) => unit.kind === kind).map((unit) => unit.name);
}

/** The first unit of a key that the table holds: the unit its value is in. */
function keyUnit(units: readonly string[] | undefined): Unit | undefined {
  for (const unit of units ?? []) {
    const found = UNITS.get(normaliseUnit(unit));
    if (found) return found;
  }
  return undefined;
}

/** True when an amount in the key's unit can be given in another one. */
export function hasOtherUnits(units: readonly string[] | undefined): boolean {
  return keyUnit(units) !== undefined;
}

interface Typed {
  rest: string;
  name: string;
  /** The key's own unit. */
  own: string;
  /** How many of the typed unit make one of the key's: 1000 for a key in g and an answer in mg. */
  size: Size;
}

/** The other unit an answer ends in, or null when it has none of the key's kind. */
function typedUnit(units: readonly string[] | undefined, text: string): Typed | null {
  const own = keyUnit(units);
  if (!own) return null;
  const { rest, unit } = splitTrailingUnit(text, unitsOfKind(own.kind));
  const typed = unit === null ? undefined : UNITS.get(unit);
  if (!typed || typed === own) return null;
  const size: Size = [own.size[0] * typed.size[1], own.size[1] * typed.size[0]];
  return { rest, name: typed.name, own: own.name, size };
}

/** Below this the engine's comparison is too loose; the amount is then compared in the key's unit. */
const SMALLEST = 1e-3;

/**
 * The key in the unit the answer ends in, or null when there is none of the same kind or its value
 * would be very small there (`0.000005 m` for 5 µm, which `amountInKeyUnit` reads). A rounding
 * asked for holds in the key's own unit: its rounded value, `expected`, is what is converted.
 */
export function numericKeyInTypedUnit(
  key: NumericKey,
  text: string,
  expected: number,
): NumericKey | null {
  const typed = typedUnit(key.units, text);
  if (!typed) return null;
  const [n, d] = typed.size;
  const value = (expected * n) / d;
  if (expected !== 0 && Math.abs(value) < SMALLEST) return null;
  const { tolerance } = key;
  const scaled = tolerance && 'abs' in tolerance ? { abs: (tolerance.abs * n) / d } : tolerance;
  return {
    ...key,
    sig_figs: undefined,
    decimal_places: undefined,
    value,
    units: [typed.name],
    unit_required: true,
    ...(scaled ? { tolerance: scaled } : {}),
  };
}

const asText = (value: number) => String(Number(value.toPrecision(15)));

/** The typed amount in the key's own unit, `0.47124 L` as `471.24 cm^3`; null when not a decimal. */
export function amountInKeyUnit(key: NumericKey, text: string): string | null {
  const typed = typedUnit(key.units, text);
  const amount = typed && parseDecimal(typed.rest);
  if (!typed || !amount) return null;
  const [n, d] = typed.size;
  return `${asText((amount.value * d) / n)} ${typed.own}`;
}

const PLAIN_NUMBER = /^-?\d+(?:\.\d+)?$/;

/** The same for an exact key: `10π m` is `(10π)*1000/1` in mm. Null for a list, a ratio or a point. */
export function exactKeyInTypedUnit(key: ExactKey, text: string): ExactKey | null {
  const typed = typedUnit(key.units, text);
  if (!typed) return null;
  const [n, d] = typed.size;
  const accepted = key.accepted.flatMap((form) => {
    const value = (cleanMathText(form).split('=').pop() as string).trim();
    if (/[,:;<>±]/.test(value)) return [];
    if (PLAIN_NUMBER.test(value)) return [asText((Number(value) * n) / d)];
    return [`(${value})*${n}/${d}`];
  });
  return accepted.length > 0
    ? { ...key, accepted, units: [typed.name], unit_required: true }
    : null;
}

/**
 * Where a lesson teaches the prefixes, `ML` is a megalitre, in the key and in the answer; anywhere
 * else it is millilitres typed with capitals on (docs/adr/0145).
 */
export function withStrictUnits<K extends NumericKey | ExactKey>(
  key: K,
  text: string,
): [K, string] {
  if (!key.units_strict) return [key, text];
  const strict = (s: string) => s.replace(/(?<!\p{L})ML(?!\p{L})/gu, 'Ml');
  return [{ ...key, units: key.units?.map(strict) }, strict(text)];
}

const MAX_STEM = 10_000;
const ASKED =
  /\b(?:in|into|to|how many|number of) (?:the nearest |whole |more |fewer |extra )?((?:square |cubic )?[a-zμ]{1,20}(?:\^?[23](?!\d))?(?:(?:\/| per )[a-z]{1,10})?)/gi;

/**
 * True when the question names the key's unit as the unit of its answer: "in metres", "into kg",
 * "how many minutes". Read widely: a unit named beside the data counts too, which only keeps the
 * unit of the key.
 */
export function asksForUnit(units: readonly string[] | undefined, stem: string): boolean {
  if (!hasOtherUnits(units)) return false;
  const own = new Set((units ?? []).map(normaliseUnit));
  const text = stem
    .slice(-MAX_STEM)
    .replace(/\\mu(?![a-z])|µ/g, 'μ')
    .replace(/\\(?:text|mathrm)|\\[,;! ]|[${}*]/g, '')
    .replace(/\s+/g, ' ');
  for (const [, unit = ''] of text.matchAll(ASKED)) if (own.has(normaliseUnit(unit))) return true;
  return false;
}
