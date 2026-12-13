// From any thrown value to the text a user sees. Messages come from strings.ts by code;
// anything that is not a known AppError also goes to the logger.

import { AppError, isAppError, toAppError } from '@ig-skool/shared';
import { strings } from '../strings';
import { logger } from './logger';

/**
 * A failure with a reason that belongs to one call rather than to the shared list, such as a
 * wrong password at sign-in. It is still an AppError (`bad_request`), so generic handling works.
 */
export class DetailedError<C extends string = string> extends AppError {
  readonly detail: C;

  constructor(detail: C) {
    super('bad_request', detail);
    this.name = 'DetailedError';
    this.detail = detail;
  }
}

export function userMessage(error: unknown): string {
  const appError: AppError = toAppError(error);
  if (!isAppError(error) || appError.code === 'internal') {
    logger.error('Unexpected error', { reason: appError.code });
  }
  return strings.errors[appError.code];
}
