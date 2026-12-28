// The keyed value of a numeric answer as a pupil types it (key-check.ts, keypad-check.ts).

import type { NumericKey } from '../marking/index.ts';

/**
 * The keyed value written as a pupil would type it, at the precision or in the form the key asks
 * for (`17 1/2` for `written_as` a mixed number), and with
 * three figures for a bearing (`045`).
 */
export function keyedNumberText(key: NumericKey): string {
  const text = precisionText(key);
  return key.kind === 'bearing' ? text.replace(/^\d+/, (whole) => whole.padStart(3, '0')) : text;
}

/** The largest denominator of a keyed fraction. */
const MAX_DENOMINATOR = 1000;

/** The value as a fraction in its lowest terms, or as a mixed number: 17.5 is `35/2` or `17 1/2`. */
function fractionText(value: number, mixed: boolean): string {
  for (let den = 2; den <= MAX_DENOMINATOR; den++) {
    const num = Math.round(Math.abs(value) * den);
    if (Math.abs(num / den - Math.abs(value)) > 1e-9) continue;
    const whole = Math.floor(num / den);
    const written = mixed && whole > 0 ? `${whole} ${num % den}/${den}` : `${num}/${den}`;
    return `${value < 0 ? '-' : ''}${written}`;
  }
  return String(value);
}

function precisionText(key: NumericKey): string {
  const as = key.written_as;
  if (as && !as.includes('decimal') && !Number.isInteger(key.value))
    return fractionText(key.value, as.includes('mixed_number'));
  if (key.decimal_places !== undefined) return key.value.toFixed(key.decimal_places);
  if (key.sig_figs !== undefined) {
    const text = key.value.toPrecision(key.sig_figs);
    return text.includes('e') ? String(Number(text)) : text;
  }
  return String(key.value);
}
