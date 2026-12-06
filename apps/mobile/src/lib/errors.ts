// From any thrown value to the text a user sees. Messages come from strings.ts by code;
// anything that is not a known AppError also goes to the logger.

import { isAppError, toAppError, type AppError } from '@ig-skool/shared';
import { strings } from '../strings';
import { logger } from './logger';

export function userMessage(error: unknown): string {
  const appError: AppError = toAppError(error);
  if (!isAppError(error) || appError.code === 'internal') {
    logger.error('Unexpected error', { code: appError.code, message: appError.message });
  }
  return strings.errors[appError.code];
}
