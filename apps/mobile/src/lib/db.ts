// Plumbing for a feature's api/ folder: the Supabase client or "not configured", and rows read
// with a shared zod schema, so a shape the app does not expect fails in one place.

import { AppError } from '@ig-skool/shared';
import type { z } from 'zod';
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
 * "network", anything else internal.
 */
export function dbError(error: DbError, where: string): AppError {
  if (error.code === '42501') return new AppError('forbidden', `${where} refused`);
  if (!error.code && UNREACHABLE.test(error.message ?? '')) {
    return new AppError('network', `${where} unreachable`);
  }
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

/** A parser for callFunction: the answer checked with `schema`. */
export function functionParser<S extends z.ZodType>(schema: S, name: string) {
  return (data: unknown): z.infer<S> => {
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new AppError('internal', `unexpected ${name} answer`);
    return parsed.data;
  };
}
