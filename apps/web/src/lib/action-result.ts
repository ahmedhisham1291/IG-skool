// The result of a server action that a client form shows: the data, or the code of the failure.
// Screens turn the code into text with strings.errors.

import { isAppError, type ErrorCode } from '@ig-skool/shared';

import { logger } from './logger';

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; code: ErrorCode };

export const succeed = <T>(data: T): { ok: true; data: T } => ({ ok: true, data });

/** A failure from any thrown value; anything that is not an AppError is logged as internal. */
export function failWith(error: unknown, where: string): { ok: false; code: ErrorCode } {
  if (isAppError(error)) return { ok: false, code: error.code };
  logger.error(`${where} failed`, { code: 'internal' });
  return { ok: false, code: 'internal' };
}

/** What a client sees when the action could not be reached at all. */
export const unreachable = (): { ok: false; code: ErrorCode } => ({ ok: false, code: 'network' });
