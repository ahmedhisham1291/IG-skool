// Calls an Edge Function from the panel's server with the caller's own session, and reads its
// answer: `{ data }` or `{ error: { code, message } }` (docs/ARCHITECTURE.md, "Errors").
// Features call this from their api/ folder only.

import 'server-only';
import { AppError, fromErrorBody } from '@ig-skool/shared';
import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';
import type { z } from 'zod';

import type { ServerSupabase } from './server';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function readBody(response: unknown): Promise<unknown> {
  if (!(response instanceof Response)) return undefined;
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

export async function callFunction<S extends z.ZodType>(
  supabase: ServerSupabase,
  name: string,
  body: Record<string, unknown>,
  schema: S,
): Promise<z.infer<S>> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    if (error instanceof FunctionsFetchError) throw new AppError('network', `${name} unreachable`);
    if (error instanceof FunctionsHttpError) throw fromErrorBody(await readBody(error.context));
    throw new AppError('internal', `${name} relay failed`);
  }
  if (!isRecord(data) || !('data' in data)) throw new AppError('internal', `${name}: bad answer`);
  const parsed = schema.safeParse(data.data);
  if (!parsed.success) throw new AppError('internal', `${name}: unexpected shape`);
  return parsed.data;
}
