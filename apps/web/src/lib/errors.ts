// From any thrown value to the text a user sees. Messages come from strings.ts by code;
// anything that is not a known AppError also goes to the logger.

import { isAppError, toAppError } from '@ig-skool/shared';
import { strings } from '@/strings';
import { logger } from './logger';

export function userMessage(error: unknown): string {
  const appError = toAppError(error);
  if (!isAppError(error) || appError.code === 'internal') {
    logger.error('Unexpected error', {
      reason: appError.code,
      name: error instanceof Error ? error.name : undefined,
    });
  }
  return strings.errors[appError.code];
}
