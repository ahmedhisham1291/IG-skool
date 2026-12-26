// Free or Pro is an admin's choice: the action refuses anyone else before the database does.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const rpc = vi.fn();
let role = 'admin';
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
vi.mock('@/lib/access', () => ({ getCurrentStaff: async () => ({ id: 'me', role }) }));
vi.mock('@/lib/supabase/server', () => ({ createSupabaseServerClient: async () => ({ rpc }) }));

const { setLessonsFree } = await import('./lesson-access');
const ID = '20000000-0000-4000-8000-000000000003';

beforeEach(() => {
  role = 'admin';
  rpc.mockReset().mockResolvedValue({ data: 3, error: null });
});

describe('setLessonsFree', () => {
  it('names one lesson or one chapter, never both', async () => {
    expect(await setLessonsFree({ kind: 'section', id: ID, free: true })).toEqual({
      ok: true,
      data: { changed: 3 },
    });
    expect(rpc).toHaveBeenLastCalledWith('admin_set_lessons_free', { p_free: true, p_section: ID });
    await setLessonsFree({ kind: 'lesson', id: ID, free: false });
    expect(rpc).toHaveBeenLastCalledWith('admin_set_lessons_free', { p_free: false, p_lesson: ID });
  });

  it('refuses an editor, bad input and unknown fields without a call', async () => {
    role = 'editor';
    expect(await setLessonsFree({ kind: 'lesson', id: ID, free: true })).toMatchObject({
      failure: 'forbidden',
    });
    role = 'admin';
    expect(await setLessonsFree({ kind: 'lesson', id: 'x', free: true })).toMatchObject({
      failure: 'bad_request',
    });
    const extra = { kind: 'lesson' as const, id: ID, free: true, actor: ID };
    expect(await setLessonsFree(extra)).toMatchObject({ failure: 'bad_request' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('says so when the lesson is gone', async () => {
    rpc.mockResolvedValue({ data: null, error: { code: 'P0002' } });
    expect(await setLessonsFree({ kind: 'lesson', id: ID, free: true })).toMatchObject({
      failure: 'not_found',
    });
  });
});
