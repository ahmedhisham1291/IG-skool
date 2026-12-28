import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// The link in an invite email (review E-2): a GET only shows a page, and the one-time token is
// spent by the page's button (a POST), never by a mail scanner fetching the link.

vi.mock('server-only', () => ({}));
const env = vi.hoisted(() => ({
  supabase: { url: 'https://abc.supabase.co', anonKey: 'anon value' },
  turnstile: null,
  sentry: null,
  gallery: false,
  parentWeb: false,
  appName: 'IG-Skool',
}));
vi.mock('@/lib/env', () => ({ env }));

class Redirect extends Error {
  constructor(readonly to: string) {
    super(`redirect ${to}`);
  }
}
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Redirect(to);
  },
  notFound: () => {
    throw new Error('not found');
  },
}));

const userId = '10000000-0000-4000-8000-000000000003';
let role = 'teacher';
let deactivated: string | null = null;
/** The database's answer when it cannot be reached; null while it answers. */
let outage: { code: string } | null = null;
const verifyOtp = vi.fn(async () => ({ data: { user: { id: userId } }, error: null as unknown }));
const signOut = vi.fn(async () => ({ error: null }));
const getUser = vi.fn(async () => ({ data: { user: { id: userId } }, error: null }));
const getClaims = vi.fn(async () => ({ data: { claims: { sub: userId } }, error: null }));
const rpc = vi.fn(async () => ({ data: [], error: null }));
const from = vi.fn(() => ({
  select: () => ({
    eq: () => ({
      maybeSingle: async () =>
        outage
          ? { data: null, error: outage }
          : { data: { role, deactivated_at: deactivated }, error: null },
    }),
  }),
}));
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth: { verifyOtp, signOut, getUser, getClaims },
    from,
    rpc,
  }),
}));

const linkId = 'invite-link-of-this-test';
const invalid = '/sign-in?reason=link_invalid';

beforeEach(() => {
  role = 'teacher';
  deactivated = null;
  outage = null;
  env.parentWeb = false;
  vi.clearAllMocks();
});

/** Whatever answers a GET of /auth/confirm: a route handler or a page. Returns where it went. */
async function getLink(query: string): Promise<{ ran: number; to: string | null }> {
  const modules = import.meta.glob<Record<string, unknown>>('/src/app/auth/confirm/*.{ts,tsx}');
  let ran = 0;
  let to: string | null = null;
  for (const [file, load] of Object.entries(modules)) {
    if (file.endsWith('.test.ts') || file.endsWith('.test.tsx')) continue;
    const mod = await load();
    try {
      if (typeof mod.GET === 'function') {
        ran += 1;
        const res = (await mod.GET(new NextRequest(`http://panel.test/auth/confirm?${query}`))) as
          Response | undefined;
        to = res?.headers.get('location') ?? null;
      } else if (typeof mod.default === 'function') {
        ran += 1;
        const searchParams = Promise.resolve(Object.fromEntries(new URLSearchParams(query)));
        await mod.default({ searchParams, params: Promise.resolve({}) });
      }
    } catch (error) {
      if (!(error instanceof Redirect)) throw error;
      to = error.to;
    }
  }
  return { ran, to };
}

describe('GET /auth/confirm', () => {
  it('never spends the token: a link scanner that fetches it changes nothing', async () => {
    for (const type of ['invite', 'recovery']) {
      const { ran } = await getLink(`token_hash=${linkId}&type=${type}`);
      expect(ran).toBeGreaterThan(0);
    }
    expect(verifyOtp).not.toHaveBeenCalled();
    expect(signOut).not.toHaveBeenCalled();
  });

  it('sends a missing or malformed link to the usual "link invalid" notice', async () => {
    for (const query of ['', 'type=invite', `token_hash=${linkId}&type=signup`]) {
      expect((await getLink(query)).to).toBe(invalid);
    }
    expect(verifyOtp).not.toHaveBeenCalled();
  });
});

const { confirmEmailLink } = await import('./confirm');

describe('confirmEmailLink (the button)', () => {
  async function press(input: unknown): Promise<string> {
    try {
      await confirmEmailLink(input as never);
    } catch (error) {
      if (error instanceof Redirect) return error.to;
      throw error;
    }
    return 'no redirect';
  }

  it('verifies the token once and goes on to set a password', async () => {
    expect(await press({ tokenHash: linkId, type: 'invite' })).toBe('/set-password');
    expect(verifyOtp).toHaveBeenCalledTimes(1);
    expect(verifyOtp).toHaveBeenCalledWith({ type: 'invite', token_hash: linkId });
  });

  it('answers a spent or expired token with the usual notice, saying nothing more', async () => {
    verifyOtp.mockResolvedValueOnce({
      data: { user: null } as never,
      error: { code: 'otp_expired' },
    });
    expect(await press({ tokenHash: linkId, type: 'invite' })).toBe(invalid);
  });

  it('refuses bad input before calling Auth', async () => {
    const bad = [
      { tokenHash: 'f'.repeat(300), type: 'invite' },
      { tokenHash: '', type: 'invite' },
      { tokenHash: 'not a hash<script>', type: 'invite' },
      { tokenHash: linkId, type: 'signup' },
      { tokenHash: linkId, type: 'invite', next: 'https://evil.example' },
      null,
    ];
    for (const input of bad) expect(await press(input)).toBe(invalid);
    expect(verifyOtp).not.toHaveBeenCalled();
  });

  it('does not spend the link of an invited parent while the parent area is closed', async () => {
    const input = { tokenHash: linkId, type: 'invite', forParent: true };
    expect(await press(input)).toBe('/sign-in?reason=parents_closed');
    expect(verifyOtp).not.toHaveBeenCalled();
    env.parentWeb = true;
    role = 'parent';
    expect(await press(input)).toBe('/set-password');
  });

  it('takes an invited parent to their password while the parent area is on', async () => {
    env.parentWeb = true;
    role = 'parent';
    expect(await press({ tokenHash: linkId, type: 'invite' })).toBe('/set-password');
    role = 'kid';
    expect(await press({ tokenHash: linkId, type: 'invite' })).toBe('/sign-in?reason=refused');
  });

  it('keeps an invited parent signed in through an outage: the link is spent', async () => {
    env.parentWeb = true;
    outage = { code: '' };
    const answer = await confirmEmailLink({ tokenHash: linkId, type: 'invite', forParent: true });
    expect(answer).toEqual({
      ok: false,
      failure: 'unavailable',
      ref: expect.stringMatching(/^[A-Z]{6}$/),
      goOn: '/set-password',
    });
    expect(signOut).not.toHaveBeenCalled();
  });

  it('refuses a deactivated account and signs it out', async () => {
    deactivated = '2026-12-01T10:00:00Z';
    expect(await press({ tokenHash: linkId, type: 'invite' })).toBe('/sign-in?reason=refused');
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('lets no parent or kid in through a link while it is off', async () => {
    for (const other of ['parent', 'kid']) {
      role = other;
      expect(await press({ tokenHash: linkId, type: 'recovery' })).toBe('/sign-in?reason=refused');
    }
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
  });
});
