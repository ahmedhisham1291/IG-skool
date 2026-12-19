// The keyed value of a numeric answer as a pupil types it (key-check.ts, keypad-check.ts).

import type { NumericKey } from '../marking/index.ts';

/**
 * The keyed value written as a pupil would type it, at the precision the key asks for, and with
 * three figures for a bearing (`045`).
 */
export function keyedNumberText(key: NumericKey): string {
  const text = precisionText(key);
  return key.kind === 'bearing' ? text.replace(/^\d+/, (whole) => whole.padStart(3, '0')) : text;
}

function precisionText(key: NumericKey): string {
  if (key.decimal_places !== undefined) return key.value.toFixed(key.decimal_places);
  if (key.sig_figs !== undefined) {
    const text = key.value.toPrecision(key.sig_figs);
    return text.includes('e') ? String(Number(text)) : text;
  }
  return String(key.value);
}
