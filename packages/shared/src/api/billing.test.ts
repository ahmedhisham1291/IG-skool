import { describe, expect, it } from 'vitest';
import {
  type FamilyBillingFacts,
  billingStateResponse,
  kidStateFrom,
  parentStateFrom,
} from './billing.ts';

const KID_A = '10000000-0000-4000-8000-00000000000a';
const KID_B = '10000000-0000-4000-8000-00000000000b';

function kid(id: string, access: 'trial' | 'pro' | 'grant' | 'none') {
  return {
    id,
    first_name: 'Laila',
    created_at: '2026-12-15T10:00:00Z',
    access,
    access_ends_at: access === 'none' ? null : '2026-12-22T10:00:00Z',
    seat: access === 'pro',
  };
}

function facts(over: Partial<FamilyBillingFacts> = {}): FamilyBillingFacts {
  return { free_period: false, max_kids: 10, moves_left: 2, subscription: null, kids: [], ...over };
}

const pro = (level: number) => ({
  level,
  billing_interval: 'month' as const,
  provider: 'mock',
  status: 'active',
  current_period_end: '2027-01-03T10:00:00Z',
  grace_ends_at: null,
  pending_level: null,
  pending_interval: null,
  pending_kid_ids: null as string[] | null,
  auto_renew: true,
});

describe('billing-state answers', () => {
  it('a kid is open with any current access and asks the parent without', () => {
    const f = facts({ kids: [kid(KID_A, 'trial'), kid(KID_B, 'none')] });
    expect(kidStateFrom(f, KID_A)).toEqual({
      role: 'kid',
      access: 'open',
      ends_at: '2026-12-22T10:00:00Z',
    });
    expect(kidStateFrom(f, KID_B)).toEqual({ role: 'kid', access: 'ask_parent', ends_at: null });
    expect(kidStateFrom(f, '10000000-0000-4000-8000-0000000000cc')).toBeNull();
  });

  it('every kid is open while the free period is on', () => {
    const f = facts({ free_period: true, kids: [kid(KID_B, 'none')] });
    expect(kidStateFrom(f, KID_B)).toEqual({ role: 'kid', access: 'open', ends_at: null });
    expect(parentStateFrom(f).kids[0]?.open).toBe(true);
  });

  it('the parent sees the level and each kid', () => {
    const state = parentStateFrom(
      facts({
        subscription: pro(1),
        kids: [kid(KID_A, 'pro'), kid(KID_B, 'trial')],
      }),
    );
    expect(state).toMatchObject({ level: 1, route: 'mock', moves_left: 2, auto_renew: true });
    expect(state.kids.map((k) => [k.seat, k.seat_after])).toEqual([
      [true, null],
      [false, null],
    ]);
    expect(state.kids.map((k) => k.open)).toEqual([true, true]);
    expect(billingStateResponse.parse(state)).toEqual(state);
  });

  it('the parent sees who keeps Pro after a change that waits', () => {
    const state = parentStateFrom(
      facts({
        subscription: { ...pro(2), pending_level: 1, pending_kid_ids: [KID_B] },
        kids: [kid(KID_A, 'pro'), kid(KID_B, 'pro')],
      }),
    );
    expect(state.kids.map((k) => [k.seat, k.seat_after])).toEqual([
      [true, false],
      [true, true],
    ]);
  });

  it('a kid answer carries no price, level or sibling', () => {
    const answer = kidStateFrom(facts({ kids: [kid(KID_A, 'pro'), kid(KID_B, 'pro')] }), KID_A);
    expect(Object.keys(answer ?? {}).sort()).toEqual(['access', 'ends_at', 'role']);
    expect(JSON.stringify(answer)).not.toMatch(/EGP|price|level|Pro|Laila/);
  });
});
