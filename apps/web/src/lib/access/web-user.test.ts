import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Who a signed-in person is on the web. Staff code asks getCurrentStaff() and the parent area
// asks getCurrentParent(): neither ever answers the other's people (docs/adr/0122).
vi.mock('server-only', () => ({}));
vi.mock('react', async (original) => ({
  ...(await original<typeof import('react')>()),
  cache: <T>(fn: T) => fn,
}));
const env = { parentWeb: true, supabase: { url: 'http://127.0.0.1:54321' } };
vi.mock('@/lib/env', () => ({ env }));
vi.mock('@/lib/supabase/client', () => ({ refreshRefusal: () => null }));

const db: { role: string; strong: boolean; deactivated: string | null; signedIn: boolean } = {
  role: 'parent',
  strong: true,
  deactivated: null,
  signedIn: true,
};
const ID = '10000000-0000-4000-8000-000000000001';
vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth: {
      getClaims: async () => ({
        data: db.signedIn ? { claims: { sub: ID, email: 'nadia@example.com' } } : null,
      }),
    },
    rpc: async () => ({ data: db.strong, error: null }),
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: { role: db.role, display_name: null, deactivated_at: db.deactivated },
            error: null,
          }),
        }),
      }),
    }),
  }),
}));

const { getCurrentStaff } = await import('./staff');
const { getCurrentParent } = await import('./parent');
const { staffClient } = await import('@/lib/data/staff-client');
const { parentClient } = await import('@/lib/data/parent-client');

const codeOf = (work: Promise<unknown>) =>
  work.then(
    () => 'allowed',
    (error: unknown) => (error instanceof AppError ? error.code : 'other'),
  );

beforeEach(() => {
  Object.assign(db, { role: 'parent', strong: true, deactivated: null, signedIn: true });
  env.parentWeb = true;
});

describe('the signed-in person', () => {
  it('is a parent to the parent area and nobody to the panel', async () => {
    await expect(getCurrentParent()).resolves.toMatchObject({ id: ID, role: 'parent' });
    await expect(getCurrentStaff()).resolves.toBeNull();
    expect(await codeOf(staffClient(['admin', 'editor', 'teacher']))).toBe('unauthenticated');
    expect(await codeOf(parentClient())).toBe('allowed');
  });

  it('is staff to the panel and nobody to the parent area', async () => {
    for (const role of ['admin', 'editor', 'teacher'] as const) {
      db.role = role;
      await expect(getCurrentStaff()).resolves.toMatchObject({ role });
      await expect(getCurrentParent()).resolves.toBeNull();
      expect(await codeOf(parentClient())).toBe('unauthenticated');
    }
  });

  it('is nobody with a weak session, a deactivated account, no session, or as a kid', async () => {
    for (const over of [
      { strong: false },
      { deactivated: '2026-12-01T00:00:00Z' },
      { signedIn: false },
      { role: 'kid' },
    ]) {
      Object.assign(db, { role: 'parent', strong: true, deactivated: null, signedIn: true }, over);
      await expect(getCurrentParent()).resolves.toBeNull();
      await expect(getCurrentStaff()).resolves.toBeNull();
    }
  });

  it('is nobody while the web is closed to parents; staff are not affected', async () => {
    env.parentWeb = false;
    await expect(getCurrentParent()).resolves.toBeNull();
    db.role = 'admin';
    await expect(getCurrentStaff()).resolves.toMatchObject({ role: 'admin' });
  });
});
