// From an error to what a user sees: the words from strings.ts, and the short code that support
// can look up (docs/ERROR_CODES.md). A fault on our side goes to the logger once, with the
// reference the person sees after the code. Server actions make the reference on the server, so
// that it is in the server's log.

import {
  displayCode,
  isAppError,
  isOurFault,
  referenceOf,
  toAppError,
  type ErrorCode,
  type ErrorKey,
  type ShownError,
} from '@ig-skool/shared';
import { strings } from '@/strings';
import { logger } from './logger';

/** The reference of a fault on our side, logged the first time; none for anything else. */
export function faultRef(error: unknown, key: ErrorKey): string | undefined {
  if (!isOurFault(key)) return undefined;
  const { ref, fresh } = referenceOf(error);
  if (fresh) {
    logger.error('error.shown', {
      reason: key,
      shown: displayCode(key),
      ref,
      ...(isAppError(error) || !(error instanceof Error) ? {} : { name: error.name }),
    });
  }
  return ref;
}

/** The code of an error that stopped a page from loading. */
export function shownCode(error: unknown): string {
  const { code } = toAppError(error);
  return displayCode(code, faultRef(error, code));
}

/**
 * A server action that threw instead of answering. The browser's own `TypeError` means that
 * nothing was reached; anything else is our server, for example while a new version goes live.
 */
export function codeOfThrow(error: unknown): 'network' | 'unavailable' {
  return error instanceof TypeError ? 'network' : 'unavailable';
}

/** A failed answer as a screen shows it; `message` where a screen has better words. */
export function shownFailure(
  { code, ref }: { code: ErrorCode; ref?: string | undefined },
  message: string = strings.errors[code],
): ShownError {
  return { message, code: displayCode(code, ref) };
}
