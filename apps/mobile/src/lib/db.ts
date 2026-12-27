// Plumbing for a feature's api/ folder: the Supabase client or "not configured", and rows read
// with a shared zod schema, so a shape the app does not expect fails in one place.

import { AppError, isDbUnreached, type PageAnswer, readAllRows } from '@ig-skool/shared';
import { z } from 'zod';
import { logger } from './logger';
import { supabase, type AppSupabaseClient } from './supabase';

export function db(): AppSupabaseClient {
  if (!supabase) throw new AppError('not_configured', 'supabase is not configured');
  return supabase;
}

interface DbError {
  code?: string;
  message?: string;
}

/**
 * A request that never reached the server, or ran out of time (src/lib/timedFetch): PostgREST
 * answers it with no code.
 */
const UNREACHABLE = /network request failed|failed to fetch|fetch failed|aborterror/i;

/**
 * Turns a PostgREST error into an AppError: 42501 is "not allowed", no connection is
 * "network", a server that could not reach the database is "unavailable" (docs/adr/0138), anything
 * else internal.
 */
export function dbError(error: DbError, where: string): AppError {
  if (error.code === '42501') return new AppError('forbidden', `${where} refused`);
  if (!error.code && UNREACHABLE.test(error.message ?? '')) {
    return new AppError('network', `${where} unreachable`);
  }
  if (isDbUnreached(error.code)) return new AppError('unavailable', `${where} unavailable`);
  return new AppError('internal', `${where} failed`);
}

/** The data of a `{ data, error }` answer, checked with `schema`. */
export function parseResult<S extends z.ZodType>(
  schema: S,
  result: { data: unknown; error: DbError | null },
  where: string,
): z.infer<S> {
  if (result.error) throw dbError(result.error, where);
  const parsed = schema.safeParse(result.data);
  if (!parsed.success) throw new AppError('internal', `unexpected ${where} answer`);
  return parsed.data;
}

function logIncomplete(where: string, reason = 'incomplete_read'): void {
  logger.error('A list read came back incomplete', { where, reason });
}

/** A read that did not bring everything it should: logged, and failed as `internal`. */
export function incompleteRead(where: string, reason = 'incomplete_read'): never {
  logIncomplete(where, reason);
  throw new AppError('internal', `${where}: incomplete read`);
}

/**
 * Every row of a list of any length, read in pages of 1,000 through `readAllRows` of
 * @ig-skool/shared (docs/adr/0079) and checked with `schema`. `page(from, to)` asks for
 * `count: 'exact'`, a total order that is the same on every request, and `.range(from, to)`.
 * A list that stays shorter than the server counted fails as `internal`.
 */
export async function readWholeList<S extends z.ZodType>(
  schema: S,
  where: string,
  page: (from: number, to: number) => PromiseLike<PageAnswer<unknown, DbError>>,
): Promise<z.infer<S>[]> {
  const result = await readAllRows(where, page, { onIncomplete: (w) => logIncomplete(w) });
  return parseResult(z.array(schema), result, where);
}

/**
 * Every row of a list read in one request with `count: 'exact'`. The Data API answers at most
 * max_rows rows and cuts the rest with status 200 and no error (docs/adr/0056): when fewer rows
 * arrived than the server counted, the read fails instead of handing a screen a list with holes.
 */
export function parseWholeList<S extends z.ZodType>(
  schema: S,
  result: { data: unknown; error: DbError | null; count: number | null },
  where: string,
): z.infer<S>[] {
  const rows: z.infer<S>[] = parseResult(z.array(schema), result, where);
  if (result.count !== rows.length) incompleteRead(where);
  return rows;
}

/** A parser for callFunction: the answer checked with `schema`. */
export function functionParser<S extends z.ZodType>(schema: S, name: string) {
  return (data: unknown): z.infer<S> => {
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new AppError('internal', `unexpected ${name} answer`);
    return parsed.data;
  };
}
