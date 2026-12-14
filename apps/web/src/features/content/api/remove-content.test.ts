// E-6: the database refuses to delete a lesson, section or subject that kids have quiz or exam
// attempts in (attempts.assessment_id is on delete restrict, SQLSTATE 23503). The editor is told
// that, and that the item can be set to draft instead, never that it could not be found.

import { describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { failureFrom, failureMessage } from '../model/result';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
vi.mock('@/lib/access', () => ({
  getCurrentStaff: async () => ({ id: 'editor', email: '', displayName: 'Dina', role: 'editor' }),
}));

const deleteChain = {
  delete: () => deleteChain,
  eq: () => deleteChain,
  select: async () => ({ data: null, error: { code: '23503' } }),
};
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({ from: () => deleteChain }),
}));

const { removeContent } = await import('./actions');

const LESSON = '20000000-0000-4000-8000-000000000003';

describe('a delete the database refuses because kids have worked on it', () => {
  it('maps the foreign-key refusal to a conflict', () => {
    expect(failureFrom({ code: '23503' })).toBe('conflict');
  });

  it('tells the editor that kids have worked on it and it can be set to draft', () => {
    const message = failureMessage(failureFrom({ code: '23503' }));
    expect(message).toBe(strings.content.failures.conflict);
    expect(message).toMatch(/kids have worked on/i);
    expect(message).toMatch(/draft/i);
    expect(message).not.toBe(strings.errors.not_found);
  });

  it('answers removeContent with that conflict', async () => {
    const result = await removeContent({ kind: 'lesson', id: LESSON });
    expect(result).toEqual({ ok: false, failure: 'conflict' });
    expect(result.ok ? '' : failureMessage(result.failure)).toMatch(/draft/i);
  });
});
