import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// The guard decides idleness from the server's answer (panel_access(), adr 0049), never from a
// cookie the browser holds.
vi.mock('server-only', () => ({}));
const switches = { parentWeb: false };
vi.mock('@/lib/env', () => ({ env: switches }));
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));

interface Access {
  role: string;
  strong: boolean;
  has_second_step: boolean;
  idle_expired: boolean;
  idle_limit_s: number;
}
const answer: { rows: Access[] } = { rows: [] };
const rpc = vi.fn(async () => ({ data: answer.rows, error: null }));
const signOut = vi.fn(async () => ({ error: null }));
vi.mock('@/lib/supabase/proxy', () => ({
  createSupabaseProxyClient: () => ({
    supabase: {
      auth: { getClaims: async () => ({ data: { claims: { sub: 'someone' } } }), signOut },
      rpc,
    },
    applyTo: (response: unknown) => response,
  }),
}));

const { guardRequest } = await import('./guard');

const access = (over: Partial<Access> = {}): Access => ({
  role: 'admin',
  strong: true,
  has_second_step: true,
  idle_expired: false,
  idle_limit_s: 1800,
  ...over,
});

function request(path: string, cookie?: string, headers: Record<string, string> = {}) {
  const all = new Headers(headers);
  if (cookie) all.set('cookie', cookie);
  return new NextRequest(new URL(path, 'https://panel.test'), { headers: all });
}

beforeEach(() => {
  rpc.mockClear();
  signOut.mockClear();
});

describe('guardRequest and the idle sign-out', () => {
  it('signs out a session the server reports idle, whatever cookie the browser sends', async () => {
    answer.rows = [access({ strong: false, idle_expired: true })];
    const response = await guardRequest(request('/admin/content', `igs_seen=${Date.now()}`), {});
    expect(response.headers.get('location')).toBe('https://panel.test/sign-in?reason=idle');
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('lets an active session in without any idle cookie', async () => {
    answer.rows = [access()];
    const response = await guardRequest(request('/admin/content'), {});
    expect(response.headers.get('location')).toBeNull();
    expect(signOut).not.toHaveBeenCalled();
    expect(response.cookies.get('igs_seen')).toBeUndefined();
  });

  it('asks the server, refreshing the activity for a request but not for a prefetch', async () => {
    answer.rows = [access()];
    await guardRequest(request('/admin/content'), {});
    expect(rpc).toHaveBeenLastCalledWith('panel_access', { p_touch: true });
    await guardRequest(request('/admin/people', undefined, { 'next-router-prefetch': '1' }), {});
    expect(rpc).toHaveBeenLastCalledWith('panel_access', { p_touch: false });
  });

  it('signs out an idle first-step session on the code page too', async () => {
    answer.rows = [access({ strong: false, idle_expired: true })];
    const response = await guardRequest(request('/sign-in/verify'), {});
    expect(response.headers.get('location')).toBe('https://panel.test/sign-in?reason=idle');
  });
});

describe('guardRequest and parents (PARENT_WEB, docs/adr/0122)', () => {
  it('signs a parent out while the web is staff only, as before', async () => {
    switches.parentWeb = false;
    answer.rows = [access({ role: 'parent' })];
    for (const path of ['/family', '/admin/content', '/']) {
      signOut.mockClear();
      const response = await guardRequest(request(path), {});
      expect(response.headers.get('location')).toBe('https://panel.test/sign-in?reason=refused');
      expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
    }
  });

  it('lets a parent into the parent area only, once it is on', async () => {
    switches.parentWeb = true;
    answer.rows = [access({ role: 'parent' })];
    expect((await guardRequest(request('/family'), {})).headers.get('location')).toBeNull();
    const refused = await guardRequest(request('/admin/people'), {});
    expect(refused.headers.get('location')).toBe('https://panel.test/family');
  });

  it('never lets a kid in, whatever the switch', async () => {
    switches.parentWeb = true;
    answer.rows = [access({ role: 'kid' })];
    const response = await guardRequest(request('/family'), {});
    expect(response.headers.get('location')).toBe('https://panel.test/sign-in?reason=refused');
  });
});

describe('how the proxy reaches the guard', () => {
  it('imports it directly, and the access index does not carry it (docs/adr/0088)', async () => {
    const { readFile } = await import('node:fs/promises');
    const read = (path: string) => readFile(new URL(path, import.meta.url), 'utf8');
    expect(await read('../../proxy.ts')).toContain("from '@/lib/access/guard'");
    expect(await read('./index.ts')).not.toContain('guardRequest');
  });
});
