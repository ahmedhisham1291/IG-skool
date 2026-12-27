// Calls an Edge Function from the panel's server with the caller's own session, and reads its
// answer: `{ data }` or `{ error: { code, message } }` (docs/ARCHITECTURE.md, "Errors").
// Features call this from their api/ folder only.

import 'server-only';
import { AppError, fromFailedAnswer } from '@ig-skool/shared';
import { FunctionsHttpError } from '@supabase/supabase-js';
import type { z } from 'zod';

import type { ServerSupabase } from './server';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function failedAnswer(response: unknown): Promise<AppError> {
  if (!(response instanceof Response)) return new AppError('internal', 'no response');
  const body: unknown = await response.json().catch(() => undefined);
  const retryAfter = response.headers.get('retry-after');
  return fromFailedAnswer({ status: response.status, body, retryAfter });
}

export async function callFunction<S extends z.ZodType>(
  supabase: ServerSupabase,
  name: string,
  body: Record<string, unknown>,
  schema: S,
): Promise<z.infer<S>> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    if (error instanceof FunctionsHttpError) throw await failedAnswer(error.context);
    // Our own server did not reach it: the visitor's connection is not to blame.
    throw new AppError('unavailable', `${name} unreachable`);
  }
  if (!isRecord(data) || !('data' in data)) throw new AppError('internal', `${name}: bad answer`);
  const parsed = schema.safeParse(data.data);
  if (!parsed.success) throw new AppError('internal', `${name}: unexpected shape`);
  return parsed.data;
}
