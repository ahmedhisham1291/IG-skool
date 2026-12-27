// The words for an auth failure, with its code: our own for the reasons we know, the shared ones
// otherwise. A fault on our side also says where to write.
import {
  isAppError,
  isOurFault,
  minutesLeft,
  toAppError,
  type ErrorKey,
  type ShownError,
} from '@ig-skool/shared';
import { DetailedError, showError, type ErrorWording } from '@/lib/errors';
import { strings } from '@/strings';
import { AUTH_REASON_KEYS, isAuthReason, type AuthReason } from './errors';

export function authReason(error: unknown): AuthReason | null {
  return error instanceof DetailedError && isAuthReason(error.detail) ? error.detail : null;
}

const REASON_WORDS: Record<AuthReason, string> = {
  invalid_credentials: strings.auth.signIn.failedAdult,
  email_not_confirmed: strings.auth.emailNotConfirmed,
  current_password_wrong: strings.security.currentWrong,
  same_password: strings.security.samePassword,
  reauthentication_needed: strings.security.reauthenticate,
  sign_up_unavailable: strings.errorNotes.signUpDown,
};

/** `error` in words; where nothing the person does can help, with the address to write to. */
function shown(error: unknown, wording: ErrorWording = {}): ShownError {
  const key: ErrorKey = wording.key ?? toAppError(error).code;
  const words = showError(error, wording);
  return isOurFault(key) ? { ...words, help: strings.errorNotes.help } : words;
}

/** `who` picks the sign-in wording: kids sign in with a parent's code, adults with an email. */
export function authMessage(error: unknown, who: 'kid' | 'adult' = 'adult'): ShownError {
  if (who === 'kid' && isAppError(error) && error.code === 'code_invalid') {
    return shown(error, { message: strings.auth.signIn.codeInvalid });
  }
  if (isAppError(error) && error.code === 'email_code_locked') {
    const message = strings.auth.emailCode.locked(minutesLeft(error.retryAfterS));
    return shown(error, { message });
  }
  const reason = authReason(error);
  if (!reason) return shown(error);
  return shown(error, { key: AUTH_REASON_KEYS[reason], message: REASON_WORDS[reason] });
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
export function stepMessage(error: unknown, hasOther = true): ShownError {
  const words = strings.auth.twoStep;
  if (stepLocked(error)) return shown(error, { message: words.locked });
  if (isAppError(error) && error.code === 'not_configured') {
    const message = hasOther ? words.unavailable : words.unavailableOnly;
    return shown(error, { key: 'step_unavailable', message });
  }
  return authMessage(error);
}
