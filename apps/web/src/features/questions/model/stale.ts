import type { ActionResult } from './types';

/**
 * A save refused because the item changed since the editor loaded it (docs/adr/0058). A conflict
 * that names a field (a lesson that already has one, a key already shown) is another refusal.
 */
export function isStaleSave(result: ActionResult<unknown> | null): boolean {
  return result?.ok === false && result.code === 'conflict' && result.field === undefined;
}
