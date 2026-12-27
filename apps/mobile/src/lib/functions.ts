// Calls an Edge Function and reads its answer: `{ data }` or `{ error: { code, message } }`
// (docs/ARCHITECTURE.md, "Errors"). Features call this from their api/ folder only.

import { AppError, fromFailedAnswer } from '@ig-skool/shared';
import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';
import { DetailedError } from './errors';
import { supabase } from './supabase';

/** Kept here for the api/ callers; it lives in ./errors so models and hooks need no data access. */
export { DetailedError };

export interface CallOptions<T> {
  /** Validates `data`; throw on a shape the app does not expect. */
  parse: (data: unknown) => T;
  /** Give up after this long; the call then fails with `network`, like a lost connection. */
  timeoutMs?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function failedAnswer(response: unknown): Promise<AppError> {
  if (!(response instanceof Response)) return new AppError('internal', 'no response');
  const body: unknown = await response.json().catch(() => undefined);
  const retryAfter = response.headers.get('retry-after');
  return fromFailedAnswer({ status: response.status, body, retryAfter });
}

export async function callFunction<T>(
  name: string,
  body: Record<string, unknown>,
  { parse, timeoutMs }: CallOptions<T>,
): Promise<T> {
  if (!supabase) throw new AppError('not_configured', 'supabase is not configured');
  const { data, error } = await supabase.functions.invoke(name, {
    body,
    ...(timeoutMs ? { timeout: timeoutMs } : {}),
  });
  if (error) {
    if (error instanceof FunctionsFetchError) throw new AppError('network', 'function unreachable');
    if (error instanceof FunctionsHttpError) {
      throw await failedAnswer(error.context);
    }
    throw new AppError('unavailable', 'function relay failed', { cause: error });
  }
  if (!isRecord(data) || !('data' in data)) {
    throw new AppError('internal', 'unexpected function answer');
  }
  return parse(data.data);
}
