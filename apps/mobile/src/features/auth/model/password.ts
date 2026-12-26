// The password policy lives once, in packages/shared. This file only gives its answers words.
import {
  passwordStrength,
  refineNewPassword,
  type NewPasswordFields,
  type PasswordContext,
} from '@ig-skool/shared';
import type { StrengthLevel } from '@/ui';
import { strings } from '@/strings';

/** The shared check of a new password and its repeat, in our words, for `superRefine`. */
export function newPasswordRule<T extends NewPasswordFields>(
  context: PasswordContext | ((values: T) => PasswordContext) = {},
) {
  return refineNewPassword<T>((problem) => strings.password[problem], context);
}

/** The meter's level: empty shows nothing; any typed password shows at least "Too weak". */
export function meterLevel(password: string, context: PasswordContext = {}): StrengthLevel {
  if (password.length === 0) return 0;
  return Math.max(1, passwordStrength(password, context)) as StrengthLevel;
}
