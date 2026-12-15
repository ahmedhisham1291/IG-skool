// The question bank's client: staffClient (the one copy, in src/lib/data) for editors and
// admins; RLS refuses everyone else too. Database errors map through src/lib/results.ts.

import 'server-only';

import { staffClient } from '@/lib/data/staff-client';
import type { ServerSupabase } from '@/lib/supabase/server';

export const IMAGE_BUCKET = 'question-images';

const EDITOR_ROLES = ['editor', 'admin'] as const;

export async function editorClient(): Promise<ServerSupabase> {
  return (await staffClient(EDITOR_ROLES)).supabase;
}
