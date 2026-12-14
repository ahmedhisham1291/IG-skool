// The question bank's client and error mapping. The client is staffClient (the one copy, in
// src/lib/data) for editors and admins; RLS refuses everyone else too.

import 'server-only';
import { AppError, type ErrorCode } from '@ig-skool/shared';

import { staffClient } from '@/lib/data/staff-client';
import { logger } from '@/lib/logger';
import type { ServerSupabase } from '@/lib/supabase/server';

export const IMAGE_BUCKET = 'question-images';

const EDITOR_ROLES = ['editor', 'admin'] as const;

export async function editorClient(): Promise<ServerSupabase> {
  return (await staffClient(EDITOR_ROLES)).supabase;
}

const BY_SQLSTATE: Record<string, ErrorCode> = {
  '23505': 'conflict',
  '23503': 'conflict',
  '42501': 'forbidden',
  P0002: 'not_found',
  '22P02': 'bad_request',
  '23502': 'bad_request',
  '23514': 'bad_request',
  // The row changed since the form was loaded (save_question, save_assessment).
  IG002: 'conflict',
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
