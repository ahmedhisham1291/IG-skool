// The right answer of a typed question as a kid would type it, for the exam report (docs/adr/0186).
// It is made from the key, so it goes to a kid only where the worked solution does.
import { exactKeySchema, numericKeySchema, type NumericKey } from '../marking/schemas.ts';

const MAX_DENOMINATOR = 1000;

/** The fraction a key's value stands for, or null when no small one fits. */
function asFraction(value: number): string | null {
  for (let d = 2; d <= MAX_DENOMINATOR; d++) {
    const n = Math.round(value * d);
    if (Math.abs(value - n / d) < 1e-9) return `${n}/${d}`;
  }
  return null;
}

function numberText(key: NumericKey): string {
  const { value } = key;
  if (key.kind === 'bearing') return String(value).padStart(3, '0');
  if (key.decimal_places !== undefined) return value.toFixed(key.decimal_places);
  if (key.sig_figs !== undefined) return String(Number(value.toPrecision(key.sig_figs)));
  const wantsFraction =
    key.form === 'fraction' || (key.allow_fraction === true && String(value).length > 6);
  const fraction = wantsFraction && !Number.isInteger(value) ? asFraction(value) : null;
  return fraction ?? String(Number(value.toPrecision(10)));
}

function withUnit(text: string, unit: string | undefined): string {
  if (!unit) return text;
  if (/^[$£€]$/.test(unit)) return `${unit}${text}`;
  return /^[%°]/.test(unit) ? `${text}${unit}` : `${text} ${unit}`;
}

/** Null for multiple choice, whose right option is named by its id, and for a key it cannot read. */
export function correctAnswerText(type: string, answerKey: unknown): string | null {
  if (type === 'numeric') {
    const key = numericKeySchema.safeParse(answerKey);
    return key.success ? withUnit(numberText(key.data), key.data.units?.[0]) : null;
  }
  if (type === 'exact') {
    const key = exactKeySchema.safeParse(answerKey);
    return key.success ? withUnit(key.data.accepted[0] ?? '', key.data.units?.[0]) : null;
  }
  return null;
}
