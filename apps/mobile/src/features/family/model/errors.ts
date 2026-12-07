// Which form field a server refusal belongs to, so the message sits under that field.
import { toAppError } from '@ig-skool/shared';

export type KidField = 'firstName' | 'username' | 'password';

export function fieldOfError(error: unknown): KidField | null {
  const code = toAppError(error).code;
  if (code === 'username_taken') return 'username';
  if (code === 'password_weak') return 'password';
  return null;
}
