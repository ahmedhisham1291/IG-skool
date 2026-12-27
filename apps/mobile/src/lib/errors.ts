// From any thrown value to what a user sees: the words from strings.ts, and the short code that
// support can look up (docs/ERROR_CODES.md). A fault on our side also goes to the logger, once,
// with the reference the person sees after the code.

import {
  AppError,
  displayCode,
  isAppError,
  isOurFault,
  referenceOf,
  toAppError,
  type ErrorCode,
  type ErrorKey,
  type ShownError,
} from '@ig-skool/shared';
import { strings } from '../strings';
import { logger } from './logger';

/**
 * A failure with a reason that belongs to one call rather than to the shared list, such as a
 * wrong password at sign-in. It is still an AppError (`bad_request` unless told otherwise), so
 * generic handling works.
 */
export class DetailedError<C extends string = string> extends AppError {
  readonly detail: C;

  constructor(detail: C, code: ErrorCode = 'bad_request') {
    super(code, detail);
    this.name = 'DetailedError';
    this.detail = detail;
  }
}

export interface ErrorWording {
  /** A reason with a code of its own; the AppError code when left out. */
  key?: ErrorKey;
  /** Words that say more here than the general ones of strings.errors. */
  message?: string;
}

function generalWords({ code, retryAfterS }: AppError): string {
  if (code === 'rate_limited' && retryAfterS) {
    return strings.errorNotes.waitMinutes(Math.ceil(retryAfterS / 60));
  }
  return strings.errors[code];
}

/** The words and the code of an error, for a Notice, an ErrorState or a toast. */
export function showError(error: unknown, wording: ErrorWording = {}): ShownError {
  const appError = toAppError(error);
  const key = wording.key ?? appError.code;
  const message = wording.message ?? generalWords(appError);
  if (!isOurFault(key)) return { message, code: displayCode(key) };
  const { ref, fresh } = referenceOf(error);
  if (fresh) {
    logger.error('error.shown', {
      reason: appError.code,
      shown: displayCode(key),
      ref,
      ...(isAppError(error) || !(error instanceof Error) ? {} : { name: error.name }),
    });
  }
  return { message, code: displayCode(key, ref) };
}
