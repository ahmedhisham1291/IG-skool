// The shared password policy, applied on the server.
import { AppError, checkPassword, type PasswordContext } from '@ig-skool/shared';

/** Throws password_weak naming the problems found by the policy in packages/shared. */
export function assertPassword(value: string, context: PasswordContext): void {
  const result = checkPassword(value, context);
  if (!result.ok)
    throw new AppError('password_weak', `Password problems: ${result.problems.join(', ')}.`);
}
