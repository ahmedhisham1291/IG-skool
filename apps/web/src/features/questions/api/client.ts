// The Supabase client for the question bank, for editors and admins only. RLS refuses everyone
// else too; this check gives them a clear answer and keeps the calls from being made at all.

import 'server-only';
import { AppError, type ErrorCode } from '@ig-skool/shared';

import { getCurrentStaff } from '@/features/access';
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';
import { createSupabaseServerClient, type ServerSupabase } from '@/lib/supabase/server';

export const IMAGE_BUCKET = 'question-images';

export async function editorClient(): Promise<ServerSupabase> {
  if (!env.supabase) throw new AppError('not_configured');
  const staff = await getCurrentStaff();
  if (!staff) throw new AppError('unauthenticated');
  if (staff.role !== 'editor' && staff.role !== 'admin') throw new AppError('forbidden');
  return createSupabaseServerClient();
}

const BY_SQLSTATE: Record<string, ErrorCode> = {
  '23505': 'conflict',
  '23503': 'conflict',
  '42501': 'forbidden',
  P0002: 'not_found',
  '22P02': 'bad_request',
  '23502': 'bad_request',
  '23514': 'bad_request',
  PGRST116: 'not_found',
};

/** Turns a Supabase error into an AppError, logging only its code. */
export function fromDbError(where: string, error: { code?: string | undefined }): AppError {
  const code = (error.code && BY_SQLSTATE[error.code]) || 'internal';
  if (code === 'internal') {
    logger.error('questions: a database call failed', { where, reason: error.code ?? 'unknown' });
  }
  return new AppError(code, `${where}: ${error.code ?? 'unknown'}`);
}
