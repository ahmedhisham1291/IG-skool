// The words for an auth failure: our own for the reasons we know, the shared ones otherwise.
import { isAppError, minutesLeft } from '@ig-skool/shared';
import { DetailedError, userMessage } from '@/lib/errors';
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
  if (isAppError(error) && error.code === 'email_code_locked') {
    return words.emailCode.locked(minutesLeft(error.retryAfterS));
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

/** The code was right, but the password typed with it was refused: another one is needed. */
export function passwordRefused(error: unknown): boolean {
  return isAppError(error) && (error.code === 'password_leaked' || error.code === 'password_weak');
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
