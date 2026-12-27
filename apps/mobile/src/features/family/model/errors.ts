// What a server refusal of a child's details says, and the form field it belongs to.
import { toAppError, type ShownError } from '@ig-skool/shared';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';

export type KidField = 'firstName' | 'username';

export function fieldOfError(error: unknown): KidField | null {
  const code = toAppError(error).code;
  if (code === 'username_taken') return 'username';
  return null;
}

/** create-kid answers `conflict` only when the family has no place left. */
export function addKidMessage(error: unknown): ShownError {
  const full = toAppError(error).code === 'conflict';
  return showError(error, full ? { message: strings.family.form.familyFull } : {});
}
