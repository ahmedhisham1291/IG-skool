// Calls an Edge Function and reads its answer: `{ data }` or `{ error: { code, message } }`
// (docs/ARCHITECTURE.md, "Errors"). Features call this from their api/ folder only.

import { AppError, fromErrorBody } from '@ig-skool/shared';
import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from './supabase';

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

export interface CallOptions<T> {
  /** Validates `data`; throw on a shape the app does not expect. */
  parse: (data: unknown) => T;
  /** Give up after this long; the call then fails with `network`, like a lost connection. */
  timeoutMs?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function readBody(response: unknown): Promise<unknown> {
  if (response instanceof Response) {
    try {
      return await response.json();
    } catch {
      return undefined;
    }
  }
  return undefined;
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
      throw fromErrorBody(await readBody(error.context));
    }
    throw new AppError('internal', 'function relay failed', { cause: error });
  }
  if (!isRecord(data) || !('data' in data)) {
    throw new AppError('internal', 'unexpected function answer');
  }
  return parse(data.data);
}
