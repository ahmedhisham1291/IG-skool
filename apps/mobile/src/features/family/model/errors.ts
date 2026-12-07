// Which form field a server refusal belongs to, so the message sits under that field.
import { toAppError } from '@ig-skool/shared';

export type KidField = 'firstName' | 'username';

export function fieldOfError(error: unknown): KidField | null {
  const code = toAppError(error).code;
  if (code === 'username_taken') return 'username';
  return null;
}
