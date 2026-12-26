// The server actions of the families an admin adds (docs/adr/0128): admins only, bad input stops
// before any call, and each one reaches the function that tells the parent.
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Staff } from '@/lib/access';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
const env = vi.hoisted(() => ({
  supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' },
  gallery: false,
  parentWeb: true,
}));
vi.mock('@/lib/env', () => ({ env }));
const current = vi.fn<() => Promise<Staff | null>>();
vi.mock('@/lib/access/staff', () => ({ getCurrentStaff: () => current() }));
const invoke = vi.fn<(...args: unknown[]) => Promise<{ data: unknown; error: unknown }>>();
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({ rpc: vi.fn(), functions: { invoke } }),
}));

const family = await import('./family-actions');

const childId = '10000000-0000-4000-8000-000000000007';
const parentId = '10000000-0000-4000-8000-000000000005';
const staff = (role: Staff['role']): Staff => ({
  id: '10000000-0000-4000-8000-000000000001',
  email: 'someone@example.com',
  displayName: 'Someone',
  role,
});
const child = {
  parentId,
  firstName: 'Salma',
  username: 'salma_h',
  schoolYear: 8,
  consentVersion: 'v1',
  agreed: true as const,
};
const fields = {
  first_name: 'Salma',
  username: 'salma_h',
  school_year: 8,
  consent_text_version: 'v1',
};
const answers = (data: unknown) => invoke.mockResolvedValueOnce({ data: { data }, error: null });
const kid = { kid: { id: childId, username: 'salma_h', first_name: 'Salma' } };

beforeEach(() => {
  vi.clearAllMocks();
  env.parentWeb = true;
  current.mockResolvedValue(staff('admin'));
});

describe('families an admin adds', () => {
  it('refuse everyone but an admin before any call', async () => {
    const calls = [
      () => family.inviteParent({ email: 'dina@example.com', displayName: 'Dina' }),
      () => family.addChild(child),
      () => family.makeChildCode({ childId }),
      () => family.signOutChild({ childId }),
      () => family.deleteChild({ childId }),
      () => family.setPro({ childId, pro: true, reason: 'a good reason', endsAt: null }),
    ];
    for (const run of calls) {
      current.mockResolvedValue(staff('editor'));
      expect(await run()).toEqual({ ok: false, code: 'forbidden' });
      current.mockResolvedValue(null);
      expect(await run()).toEqual({ ok: false, code: 'unauthenticated' });
    }
    expect(invoke).not.toHaveBeenCalled();
  });

  it('refuse a child without the statement, or with bad fields', async () => {
    const bad = [
      { ...child, agreed: false },
      { ...child, consentVersion: '' },
      { ...child, username: 'Not A Name' },
      { ...child, schoolYear: 6 },
      { ...child, parentId: 'nope' },
      { ...child, recorded_by: parentId },
    ];
    for (const input of bad) {
      expect(await family.addChild(input as never)).toEqual({ ok: false, code: 'bad_request' });
    }
    expect(invoke).not.toHaveBeenCalled();
  });

  it('add a child under a parent with the marker, and to the own account without it', async () => {
    answers(kid);
    expect(await family.addChild(child)).toEqual({ ok: true, data: undefined });
    expect(invoke).toHaveBeenLastCalledWith('admin-create-kid', {
      body: { ...fields, parent_id: parentId, parent_agreed: true },
    });
    answers(kid);
    expect(await family.addChild({ ...child, parentId: null })).toMatchObject({ ok: true });
    expect(invoke).toHaveBeenLastCalledWith('create-kid', { body: fields });
  });

  it('invite a parent only while the website for parents is on', async () => {
    const input = { email: ' Dina@Example.com ', displayName: 'Dina' };
    answers({ ok: true, user_id: parentId });
    expect(await family.inviteParent(input)).toEqual({ ok: true, data: { userId: parentId } });
    expect(invoke).toHaveBeenLastCalledWith('invite-parent', {
      body: { email: 'dina@example.com', display_name: 'Dina' },
    });
    env.parentWeb = false;
    invoke.mockClear();
    expect(await family.inviteParent(input)).toEqual({ ok: false, code: 'feature_off' });
    expect(invoke).not.toHaveBeenCalled();
  });

  it('answer the code once, from device-code', async () => {
    answers({ code: '12345678', expires_at: '2026-12-07T09:10:00Z' });
    expect(await family.makeChildCode({ childId })).toEqual({
      ok: true,
      data: { code: '12345678', expiresAt: '2026-12-07T09:10:00Z' },
    });
    expect(invoke).toHaveBeenLastCalledWith('device-code', { body: { kid_id: childId } });
  });

  it('make a child Pro with a reason, and refuse one without', async () => {
    const input = { childId, pro: true, reason: ' a good reason ', endsAt: null };
    answers({ ok: true, changed: true });
    expect(await family.setPro(input)).toEqual({ ok: true, data: undefined });
    expect(invoke).toHaveBeenLastCalledWith('billing-grant', {
      body: { kid_id: childId, pro: true, reason: 'a good reason', ends_at: null },
    });
    expect(await family.setPro({ ...input, reason: ' ' })).toMatchObject({ code: 'bad_request' });
  });
});
