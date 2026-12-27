// Shared plumbing of the auth api: the client or "not configured", and answers unwrapped, with a
// Supabase Auth error turned into ours (authErrors.ts).

import { AppError, type AuthErrorLike } from '@ig-skool/shared';
import { supabase, type AppSupabaseClient } from '@/lib/supabase';
import { toAuthError } from './authErrors';

export function client(): AppSupabaseClient {
  if (!supabase) throw new AppError('not_configured', 'supabase is not configured');
  return supabase;
}

type Success<R> = Extract<R, { error: null }> extends { data: infer D } ? D : never;

/** Unwrap a `{ data, error }` answer of supabase-js: the data of success, or a thrown AppError. */
export function unwrap<R extends { data: unknown; error: AuthErrorLike | null }>(
  result: R,
): Success<R> {
  if (result.error) throw toAuthError(result.error);
  return result.data as Success<R>;
}

/** For answers that carry only an error. */
export function check(result: { error: AuthErrorLike | null }): void {
  if (result.error) throw toAuthError(result.error);
}
