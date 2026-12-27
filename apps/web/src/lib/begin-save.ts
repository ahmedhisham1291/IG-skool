// What a form does with a save that takes a moment: the saved values become its base, and what the
// person typed while it was under way stays and reads as unsaved (review E-22).

import type { FieldValues, Path, PathValue, UseFormReturn } from 'react-hook-form';

const isPlain = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype;

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** `saved`, but with what differs between `sent` and `now`: field by field, a list as a whole. */
export function keepTyped(sent: unknown, now: unknown, saved: unknown): unknown {
  if (isPlain(sent) && isPlain(now) && isPlain(saved)) {
    return Object.fromEntries(
      Object.keys({ ...saved, ...now }).map((key) => [
        key,
        keepTyped(sent[key], now[key], saved[key]),
      ]),
    );
  }
  return same(sent, now) ? saved : now;
}

/**
 * Call it as the save starts; call what it answers with the values that were saved. A plain
 * `form.reset(saved)` would throw away the words typed in between.
 */
export function beginSave<T extends FieldValues>(form: UseFormReturn<T>): (saved: T) => void {
  const sent = structuredClone(form.getValues());
  return (saved) => {
    for (const key of Object.keys(saved) as Path<T>[]) {
      const now = form.getValues(key);
      const next = keepTyped(sent[key], now, saved[key]);
      if (!same(now, next)) form.setValue(key, next as PathValue<T, Path<T>>);
    }
    // keepValues: the saved values become the base, and the form is dirty where it differs.
    form.reset(saved, { keepValues: true });
  };
}
