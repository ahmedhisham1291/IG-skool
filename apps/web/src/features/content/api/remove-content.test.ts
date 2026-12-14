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
  it('answers removeContent with its own failure: kids have worked on it, set it to draft', async () => {
    const result = await removeContent({ kind: 'lesson', id: LESSON });
    expect(result).toEqual({ ok: false, failure: 'in_use' });
    const message = result.ok ? '' : failureMessage(result.failure);
    expect(message).toMatch(/kids have worked on/i);
    expect(message).toMatch(/draft/i);
    expect(message).not.toBe(strings.errors.not_found);
  });
});

describe('other conflicts keep their own words', () => {
  const changed = strings.errors.conflict;

  it('a reorder of a list that changed (PT409) says it changed, not a word about deleting', () => {
    const message = failureMessage(failureFrom({ code: 'PT409' }));
    expect(message).toBe(changed);
    expect(message).not.toMatch(/delet|draft/i);
  });

  it('a save refused because the row changed (version check) says it changed', () => {
    expect(failureMessage('conflict')).toBe(changed);
  });

  it('a foreign-key refusal on an insert or update is a conflict without the delete words', () => {
    expect(failureFrom({ code: '23503' })).toBe('conflict');
    expect(failureMessage(failureFrom({ code: '23503' }))).not.toMatch(/delet|draft/i);
  });
});
