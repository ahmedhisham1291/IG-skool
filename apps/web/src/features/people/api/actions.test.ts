import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Staff } from '@/features/access';

// Server actions are plain functions here: the caller's role decides before anything is sent.
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/env', () => ({
  env: { supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' }, gallery: false },
}));
const current = vi.fn<() => Promise<Staff | null>>();
vi.mock('@/features/access/api/staff', () => ({ getCurrentStaff: () => current() }));
const rpc = vi.fn(async () => ({ data: null, error: null }));
const invoke = vi.fn(async () => ({ data: { data: { ok: true } }, error: null }));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({ rpc, functions: { invoke } }),
}));

const people = await import('./actions');
const reports = await import('@/features/reports/api/queries');
const settings = await import('@/features/settings/api/actions');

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

describe('admin-only actions and reads', () => {
  it('refuse an editor and a teacher before calling the server', async () => {
    for (const role of ['editor', 'teacher'] as const) {
      current.mockResolvedValue(staff(role));
      expect(await people.setDeactivated({ userId: kidId, deactivated: true })).toEqual({
        ok: false,
        code: 'forbidden',
      });
      expect(await people.resetTwoStep({ userId: kidId })).toMatchObject({ code: 'forbidden' });
      expect(await people.resendInvite({ userId: kidId })).toMatchObject({ code: 'forbidden' });
      expect(await people.resetKidPassword({ kidId, password: 'harbour lights 9' })).toMatchObject({
        code: 'forbidden',
      });
      await expect(reports.getUsage()).rejects.toMatchObject({ code: 'forbidden' });
      expect(
        await settings.saveSettings({
          free_period: false,
          exam_time_limit_s: 1200,
          exam_max_attempts: 2,
          guardian_consent: { version: 'v1', text: 'Words' },
        }),
      ).toMatchObject({ code: 'forbidden' });
    }
    expect(rpc).not.toHaveBeenCalled();
    expect(invoke).not.toHaveBeenCalled();
  });

  it('refuse bad input before anything else', async () => {
    current.mockResolvedValue(staff('admin'));
    expect(await people.setDeactivated({ userId: 'nope', deactivated: true })).toMatchObject({
      code: 'bad_request',
    });
    expect(await people.resetKidPassword({ kidId, password: 'x'.repeat(500) })).toMatchObject({
      code: 'bad_request',
    });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('let an admin through to the SQL function and the Edge Function', async () => {
    current.mockResolvedValue(staff('admin'));
    expect(await people.setDeactivated({ userId: kidId, deactivated: true })).toEqual({
      ok: true,
      data: undefined,
    });
    expect(rpc).toHaveBeenCalledWith('admin_set_deactivated', {
      p_user: kidId,
      p_deactivated: true,
    });
    expect(await people.resetKidPassword({ kidId, password: 'harbour lights 9' })).toMatchObject({
      ok: true,
    });
    expect(invoke).toHaveBeenCalledWith('update-kid', {
      body: { kid_id: kidId, password: 'harbour lights 9' },
    });
  });
});
