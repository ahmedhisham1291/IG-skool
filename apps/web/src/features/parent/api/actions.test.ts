// The parent's two writes (docs/adr/0143): the caller's own family only, nobody but a parent with
// a strong session, and bad or oversized input stops before any call.
import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/env', () => ({ env: { supabase: { url: 'http://db.test', anonKey: 'anon' } } }));
let parent: { id: string; role: 'parent' } | null;
vi.mock('@/lib/access', () => ({ getCurrentParent: async () => parent }));
const rpc = vi.fn();
vi.mock('@/lib/supabase/server', () => ({ createSupabaseServerClient: async () => ({ rpc }) }));
const callFunction = vi.fn();
vi.mock('@/lib/supabase/functions', () => ({
  callFunction: (...args: unknown[]) => callFunction(...args),
}));

const { addMyChild, setWeeklyEmail } = await import('./actions');

const OTHER = '10000000-0000-4000-8000-000000000005';
const child = {
  firstName: 'Salma',
  username: 'salma_h',
  schoolYear: 8,
  consentVersion: 'v1',
  agreed: true as const,
};

beforeEach(() => {
  vi.clearAllMocks();
  parent = { id: '10000000-0000-4000-8000-000000000001', role: 'parent' };
  callFunction.mockResolvedValue({});
  rpc.mockResolvedValue({ data: [{ push: true, weekly_email: false }], error: null });
});

describe('addMyChild', () => {
  it('calls create-kid, which takes the parent from the session', async () => {
    expect(await addMyChild(child)).toEqual({ ok: true, data: undefined });
    expect(callFunction.mock.calls[0]?.slice(1, 3)).toEqual([
      'create-kid',
      { first_name: 'Salma', username: 'salma_h', school_year: 8, consent_text_version: 'v1' },
    ]);
  });

  it("refuses another family's id, a missing consent and bad or oversized fields", async () => {
    const bad = [
      { ...child, parentId: OTHER },
      { ...child, parent_id: OTHER },
      { ...child, agreed: false },
      { ...child, consentVersion: '' },
      { ...child, schoolYear: 6 },
      { ...child, username: 'a'.repeat(100_000) },
      { ...child, firstName: 'a'.repeat(100_000) },
    ];
    for (const input of bad) {
      expect(await addMyChild(input as never)).toEqual({ ok: false, code: 'bad_request' });
    }
    expect(callFunction).not.toHaveBeenCalled();
  });

  it('passes on the refusal of the server by its code', async () => {
    for (const code of [
      'username_taken',
      'conflict',
      'consent_outdated',
      'rate_limited',
    ] as const) {
      callFunction.mockRejectedValueOnce(new AppError(code));
      expect(await addMyChild(child)).toEqual({ ok: false, code });
    }
  });
});

describe('setWeeklyEmail', () => {
  it('changes the weekly email of the session only and leaves the pushes alone', async () => {
    expect(await setWeeklyEmail({ on: false })).toEqual({ ok: true, data: undefined });
    expect(rpc).toHaveBeenCalledWith('set_notification_prefs', { p_weekly_email: false });
  });

  it('refuses a named user, a push value and anything but true or false', async () => {
    for (const input of [
      { on: false, userId: OTHER },
      { on: true, push: false },
      { on: 'no' },
      {},
    ]) {
      expect(await setWeeklyEmail(input as never)).toEqual({ ok: false, code: 'bad_request' });
    }
    expect(rpc).not.toHaveBeenCalled();
  });

  it('answers a refusal of the database', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { code: '42501' } });
    expect(await setWeeklyEmail({ on: false })).toEqual({ ok: false, code: 'forbidden' });
  });
});

it('answers staff, a kid and a weak session before any call', async () => {
  parent = null;
  expect(await addMyChild(child)).toEqual({ ok: false, code: 'unauthenticated' });
  expect(await setWeeklyEmail({ on: false })).toEqual({ ok: false, code: 'unauthenticated' });
  expect(callFunction).not.toHaveBeenCalled();
  expect(rpc).not.toHaveBeenCalled();
});
