import { describe, expect, it } from 'vitest';
import {
  type FamilyBillingFacts,
  billingStateResponse,
  kidStateFrom,
  levelNeeded,
  parentStateFrom,
  upgradeRequiredFor,
} from './billing.ts';

const KID_A = '10000000-0000-4000-8000-00000000000a';
const KID_B = '10000000-0000-4000-8000-00000000000b';

function kid(id: string, access: 'trial' | 'pro' | 'grant' | 'none') {
  return {
    id,
    first_name: 'Laila',
    created_at: '2026-12-15T10:00:00Z',
    free_until: '2026-12-22T10:00:00Z',
    access,
    access_ends_at: access === 'none' ? null : '2026-12-22T10:00:00Z',
  };
}

function facts(over: Partial<FamilyBillingFacts> = {}): FamilyBillingFacts {
  return { free_period: false, max_kids: 3, trials_used: 3, subscription: null, kids: [], ...over };
}

const pro = (level: number) => ({
  level,
  billing_interval: 'month' as const,
  provider: 'mock',
  status: 'active',
  current_period_end: '2027-01-03T10:00:00Z',
  grace_ends_at: null,
  pending_level: null,
  auto_renew: true,
});

describe('family levels', () => {
  it('needs the level equal to the number of kids, up to Pro 3', () => {
    expect([0, 1, 2, 3, 4].map(levelNeeded)).toEqual([0, 1, 2, 3, null]);
  });

  it('asks to move up before a kid is added only on Pro with no free week left', () => {
    const one = [kid(KID_A, 'pro')];
    expect(upgradeRequiredFor(facts({ subscription: pro(1), kids: one }))).toBe(2);
    expect(upgradeRequiredFor(facts({ subscription: pro(2), kids: one }))).toBeNull();
    expect(
      upgradeRequiredFor(facts({ trials_used: 2, subscription: pro(1), kids: one })),
    ).toBeNull();
    expect(upgradeRequiredFor(facts({ kids: one }))).toBeNull();
  });

  it('never asks while the free period is on', () => {
    const one = [kid(KID_A, 'pro')];
    expect(
      upgradeRequiredFor(facts({ free_period: true, subscription: pro(1), kids: one })),
    ).toBeNull();
  });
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

  it('the parent sees level, free weeks left and each kid', () => {
    const state = parentStateFrom(
      facts({
        trials_used: 2,
        subscription: pro(1),
        kids: [kid(KID_A, 'pro'), kid(KID_B, 'trial')],
      }),
    );
    expect(state).toMatchObject({ level: 1, route: 'mock', level_needed: 2, free_weeks_left: 1 });
    expect(state.kids.map((k) => k.open)).toEqual([true, true]);
    expect(billingStateResponse.parse(state)).toEqual(state);
  });

  it('a kid answer carries no price, level or sibling', () => {
    const answer = kidStateFrom(facts({ kids: [kid(KID_A, 'pro'), kid(KID_B, 'pro')] }), KID_A);
    expect(Object.keys(answer ?? {}).sort()).toEqual(['access', 'ends_at', 'role']);
    expect(JSON.stringify(answer)).not.toMatch(/EGP|price|level|Pro|Laila/);
  });
});
