// Shared plumbing of the auth api: the client or "not configured", and Supabase Auth errors
// turned into AppErrors (a DetailedError when we have our own words for it).

import { AppError } from '@ig-skool/shared';
import { DetailedError } from '@/lib/errors';
import { supabase, type AppSupabaseClient } from '@/lib/supabase';
import { reasonFromSupabaseCode, sharedCodeFromSupabase } from '../model/errors';

export function client(): AppSupabaseClient {
  if (!supabase) throw new AppError('not_configured', 'supabase is not configured');
  return supabase;
}

interface AuthLikeError {
  code?: string;
  status?: number;
  name?: string;
  message?: string;
  /** Why a password was refused (AuthWeakPasswordError). */
  reasons?: readonly string[];
}

/** Map a Supabase Auth error; never keeps its message, which may echo input. */
export function toAuthError(error: AuthLikeError): AppError {
  const reason = reasonFromSupabaseCode(error.code);
  if (reason) return new DetailedError(reason);
  const shared = sharedCodeFromSupabase(error.code, error.reasons);
  if (shared) return new AppError(shared, error.code ?? shared);
  if (error.status === 429) return new AppError('rate_limited', 'auth rate limited');
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) {
    return new AppError('network', 'auth unreachable');
  }
  return new AppError('internal', `auth error ${error.code ?? error.status ?? 'unknown'}`);
}

type Success<R> = Extract<R, { error: null }> extends { data: infer D } ? D : never;

/** Unwrap a `{ data, error }` answer of supabase-js: the data of success, or a thrown AppError. */
export function unwrap<R extends { data: unknown; error: AuthLikeError | null }>(
  result: R,
): Success<R> {
  if (result.error) throw toAuthError(result.error);
  return result.data as Success<R>;
}

/** For answers that carry only an error. */
export function check(result: { error: AuthLikeError | null }): void {
  if (result.error) throw toAuthError(result.error);
}
