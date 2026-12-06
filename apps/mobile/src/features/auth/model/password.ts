// The password policy lives once, in packages/shared. This file only gives its answers words.
import {
  checkPassword,
  passwordStrength,
  type PasswordContext,
  type PasswordProblem,
} from '@ig-skool/shared';
import type { StrengthLevel } from '@/ui';
import { strings } from '@/strings';

/** The message for the first problem of a password, or null when the policy accepts it. */
export function passwordMessage(password: string, context: PasswordContext = {}): string | null {
  const problem: PasswordProblem | undefined = checkPassword(password, context).problems[0];
  return problem ? strings.password[problem] : null;
}

/** The meter's level: empty shows nothing; any typed password shows at least "Too weak". */
export function meterLevel(password: string, context: PasswordContext = {}): StrengthLevel {
  if (password.length === 0) return 0;
  return Math.max(1, passwordStrength(password, context)) as StrengthLevel;
}
