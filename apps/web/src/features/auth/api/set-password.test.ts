import { beforeEach, describe, expect, it, vi } from 'vitest';

// The "Set your password" page (docs/adr/0132): in only with the password set and every other
// session of the account ended.
vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({ env: { supabase: {}, turnstile: null, parentWeb: true } }));
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock('./sign-up-phone', () => ({ forgetSignUpPhone: vi.fn() }));
vi.mock('./browser-id', () => ({ browserId: async () => 'the id of this browser' }));
const callFunction = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/functions', () => ({ callFunction }));
type Answer = { error: { code?: string; status?: number } | null };
const auth = {
  getUser: vi.fn(async () => ({
    data: { user: { id: 'someone', email: 'nadia@example.com' } },
    error: null,
  })),
  updateUser: vi.fn<(...args: unknown[]) => Promise<Answer>>(),
  signOut: vi.fn<(...args: unknown[]) => Promise<Answer>>(),
};
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth,
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: { display_name: null, username: null } }) }),
      }),
    }),
    rpc: async () => ({
      data: [{ role: 'parent', strong: false, second_step_required: false }],
      error: null,
    }),
  }),
}));

const { setPassword } = await import('./actions');
const phrase = 'Quiet harbour lantern! 4817';
const save = () => setPassword({ password: phrase, confirm: phrase });

beforeEach(() => {
  vi.clearAllMocks();
  auth.updateUser.mockResolvedValue({ error: null });
  auth.signOut.mockResolvedValue({ error: null });
  callFunction.mockResolvedValue({ ok: true });
});

describe('setPassword', () => {
  it('sets it, ends the other sessions, then lets the parent in', async () => {
    await expect(save()).rejects.toThrow('redirect:/family?notice=password_saved');
    expect(auth.updateUser).toHaveBeenCalledWith({ password: phrase });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'others' });
  });

  it('stays on the page while another session may live, and a second try goes on', async () => {
    auth.signOut.mockResolvedValueOnce({ error: { status: 500 } });
    await expect(save()).resolves.toMatchObject({ ok: false, failure: 'internal' });
    expect(callFunction).not.toHaveBeenCalled();
    auth.updateUser.mockResolvedValue({ error: { code: 'same_password', status: 422 } });
    await expect(save()).rejects.toThrow('redirect:/family?notice=password_saved');
  });
});
