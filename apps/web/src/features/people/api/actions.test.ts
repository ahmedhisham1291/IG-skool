import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FEATURE_DEFAULTS } from '@ig-skool/shared';
import { FunctionsHttpError } from '@supabase/supabase-js';

import type { Staff } from '@/lib/access';

// Server actions are plain functions here: the caller's role decides before anything is sent.
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/env', () => ({
  env: { supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' }, gallery: false },
}));
const current = vi.fn<() => Promise<Staff | null>>();
vi.mock('@/lib/access/staff', () => ({ getCurrentStaff: () => current() }));
const rpc = vi.fn(async () => ({ data: null, error: null }));
const invoke = vi.fn<(...args: unknown[]) => Promise<{ data: unknown; error: unknown }>>(
  async () => ({
    data: { data: { ok: true } },
    error: null,
  }),
);
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({ rpc, functions: { invoke } }),
}));

const people = await import('./actions');
const reports = await import('@/features/reports/api/queries');
const settings = await import('@/features/settings/api/actions');
// Read this way so the file typechecks before the action exists (the failing-first commit).
const { inviteTeacher } = people as unknown as {
  inviteTeacher: (input: unknown) => Promise<unknown>;
};

const kidId = '10000000-0000-4000-8000-000000000007';
const staff = (role: Staff['role']): Staff => ({
  id: '10000000-0000-4000-8000-000000000001',
  email: 'someone@example.com',
  displayName: 'Someone',
  role,
});

beforeEach(() => {
  current.mockReset();
  rpc.mockClear();
  invoke.mockClear();
});

const adminSettings = {
  free_period: true,
  features: { ...FEATURE_DEFAULTS },
  exam_time_limit_s: 1200,
  exam_max_attempts: 2,
  guardian_consent: { version: 'v1', text: 'Words' },
};

describe('admin-only actions and reads', () => {
  it('refuse an editor and a teacher before calling the server', async () => {
    for (const role of ['editor', 'teacher'] as const) {
      current.mockResolvedValue(staff(role));
      expect(
        await people.setDeactivated({ userId: kidId, deactivated: true, reason: 'a good reason' }),
      ).toEqual({
        ok: false,
        code: 'forbidden',
      });
      expect(await people.resetTwoStep({ userId: kidId })).toMatchObject({ code: 'forbidden' });
      expect(await people.resendInvite({ userId: kidId })).toMatchObject({ code: 'forbidden' });
      await expect(reports.getUsage()).rejects.toMatchObject({ code: 'forbidden' });
      expect(
        await settings.saveSettings({
          loaded: adminSettings,
          wanted: { ...adminSettings, free_period: false },
        }),
      ).toMatchObject({ code: 'forbidden' });
    }
    expect(rpc).not.toHaveBeenCalled();
    expect(invoke).not.toHaveBeenCalled();
  });

  it('offer no kid password reset: kids have no password', () => {
    expect(people).not.toHaveProperty('resetKidPassword');
  });

  it('refuse bad input before anything else', async () => {
    current.mockResolvedValue(staff('admin'));
    expect(await people.setDeactivated({ userId: 'nope', deactivated: false })).toMatchObject({
      code: 'bad_request',
    });
    // No account is disabled without a reason.
    for (const reason of [undefined, ' ', 'x'.repeat(301)]) {
      const input = { userId: kidId, deactivated: true, reason } as never;
      expect(await people.setDeactivated(input)).toMatchObject({ code: 'bad_request' });
    }
    expect(rpc).not.toHaveBeenCalled();
  });

  it('let an admin through to the SQL function and the Edge Function', async () => {
    current.mockResolvedValue(staff('admin'));
    expect(
      await people.setDeactivated({ userId: kidId, deactivated: true, reason: 'a good reason' }),
    ).toEqual({
      ok: true,
      data: undefined,
    });
    expect(rpc).toHaveBeenCalledWith('admin_set_deactivated', {
      p_user: kidId,
      p_deactivated: true,
      p_reason: 'a good reason',
    });
    expect(await people.deleteFamily({ userId: kidId })).toMatchObject({ ok: true });
    expect(invoke).toHaveBeenCalledWith('admin-delete-family', {
      body: { parent_id: kidId, confirm: 'DELETE' },
    });
    expect(await people.resetTwoStep({ userId: kidId })).toMatchObject({ ok: true });
    expect(invoke).toHaveBeenCalledWith('reset-two-step', { body: { user_id: kidId } });
  });
});

describe('inviteTeacher (review E-5)', () => {
  const teacherId = '10000000-0000-4000-8000-000000000009';
  const input = { email: ' New.Teacher@Example.com ', displayName: ' Mona Adel ' };

  it('is for admins only: an editor or a teacher is refused before the function', async () => {
    for (const role of ['editor', 'teacher'] as const) {
      current.mockResolvedValue(staff(role));
      expect(await inviteTeacher(input)).toEqual({ ok: false, code: 'forbidden' });
    }
    current.mockResolvedValue(null);
    expect(await inviteTeacher(input)).toEqual({ ok: false, code: 'unauthenticated' });
    expect(invoke).not.toHaveBeenCalled();
  });

  it('refuses bad input before anything else', async () => {
    current.mockResolvedValue(staff('admin'));
    const bad = [
      { email: 'not an email', displayName: 'Mona' },
      { email: 'mona@example.com', displayName: '   ' },
      { email: 'mona@example.com', displayName: 'M'.repeat(81) },
      { email: 'mona@example.com', displayName: 'Mona', role: 'admin' },
      { email: 'mona@example.com' },
    ];
    for (const value of bad) {
      expect(await inviteTeacher(value)).toEqual({
        ok: false,
        code: 'bad_request',
      });
    }
    expect(invoke).not.toHaveBeenCalled();
  });

  it('calls invite-teacher with the tidied address and name', async () => {
    current.mockResolvedValue(staff('admin'));
    invoke.mockResolvedValueOnce({ data: { data: { ok: true, user_id: teacherId } }, error: null });
    expect(await inviteTeacher(input)).toEqual({ ok: true, data: { userId: teacherId } });
    expect(invoke).toHaveBeenCalledWith('invite-teacher', {
      body: { email: 'new.teacher@example.com', display_name: 'Mona Adel' },
    });
  });

  it("passes the function's error code on: an address that already has an account", async () => {
    current.mockResolvedValue(staff('admin'));
    const answer = (code: string) =>
      new FunctionsHttpError(
        new Response(JSON.stringify({ error: { code, message: 'some words' } }), { status: 409 }),
      );
    invoke.mockResolvedValueOnce({ data: null, error: answer('conflict') });
    expect(await inviteTeacher(input)).toEqual({ ok: false, code: 'conflict' });
    invoke.mockResolvedValueOnce({ data: null, error: answer('rate_limited') });
    expect(await inviteTeacher(input)).toEqual({ ok: false, code: 'rate_limited' });
  });
});
