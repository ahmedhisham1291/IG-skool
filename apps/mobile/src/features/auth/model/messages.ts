// The words for an auth failure: our own for the reasons we know, the shared ones otherwise.
import { isAppError } from '@ig-skool/shared';
import { DetailedError } from '@/lib/functions';
import { userMessage } from '@/lib/errors';
import { strings } from '@/strings';
import { isAuthReason, type AuthReason } from './errors';

export function authReason(error: unknown): AuthReason | null {
  return error instanceof DetailedError && isAuthReason(error.detail) ? error.detail : null;
}

/** `who` picks the sign-in wording: kids sign in with a parent's code, adults with an email. */
export function authMessage(error: unknown, who: 'kid' | 'adult' = 'adult'): string {
  const words = strings.auth;
  if (who === 'kid' && isAppError(error) && error.code === 'code_invalid') {
    return words.signIn.codeInvalid;
  }
  const reason = authReason(error);
  switch (reason) {
    case 'invalid_credentials':
      return words.signIn.failedAdult;
    case 'email_not_confirmed':
      return words.emailNotConfirmed;
    case 'current_password_wrong':
      return strings.security.currentWrong;
    case 'reauthentication_needed':
      return strings.security.reauthenticate;
    default:
      return userMessage(error);
  }
}

/** Whether a second-step failure locked the method and signed the session out. */
export function stepLocked(error: unknown): boolean {
  return isAppError(error) && error.code === 'code_locked';
}

/**
 * The words for a failure of the second step (adr 0026): a locked or unavailable method.
 * `hasOther` says whether the user has another method to switch to.
 */
export function stepMessage(error: unknown, hasOther = true): string {
  const words = strings.auth.twoStep;
  if (stepLocked(error)) return words.locked;
  if (isAppError(error) && error.code === 'not_configured') {
    return hasOther ? words.unavailable : words.unavailableOnly;
  }
  return authMessage(error);
}
