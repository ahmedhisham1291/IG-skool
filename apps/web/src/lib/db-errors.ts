// From a PostgREST or Postgres error to an AppError, logging only its code.

import { AppError, type ErrorCode } from '@ig-skool/shared';

import { logger } from './logger';

const BY_CODE: Record<string, ErrorCode> = {
  '42501': 'forbidden',
  '22023': 'bad_request',
  '22P02': 'bad_request',
  '23502': 'bad_request',
  '23514': 'bad_request',
  '23505': 'conflict',
  '23503': 'conflict',
  P0002: 'not_found',
  PGRST116: 'not_found',
  PGRST301: 'unauthenticated',
  PGRST303: 'unauthenticated',
  PT429: 'rate_limited',
};

export function dbError(where: string, error: { code?: string | undefined }): AppError {
  const code = (error.code && BY_CODE[error.code]) || 'internal';
  if (code === 'internal') logger.error(`${where} failed`, { code: error.code ?? null });
  return new AppError(code, `${where}: ${error.code ?? 'unknown'}`);
}
