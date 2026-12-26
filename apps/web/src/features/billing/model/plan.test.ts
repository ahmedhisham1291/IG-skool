import type { ParentBillingState } from '@ig-skool/shared';
import { describe, expect, it } from 'vitest';

import { planPageOf, previewChange, priceOf, type Prices } from './plan';

const prices: Prices = {
  'pro1.monthly': 50000,
  'pro2.monthly': 100000,
  'pro3.monthly': 150000,
  'pro2.yearly': 1000000,
};
type StateKid = ParentBillingState['kids'][number];
const kid = (id: string, over: Partial<StateKid> = {}): StateKid => ({
  id,
  first_name: id,
  access: 'none',
  open: false,
  seat: false,
  seat_after: null,
  access_ends_at: null,
  ...over,
});
const state = (over: Partial<ParentBillingState> = {}): ParentBillingState => ({
  role: 'parent',
  free_period: false,
  level: 0,
  route: null,
  status: null,
  billing_interval: null,
  auto_renew: false,
  renews_at: null,
  pending_level: null,
  pending_interval: null,
  moves_left: 2,
  max_kids: 10,
  kids: [kid('Omar'), kid('Sara')],
  ...over,
});
const paying = {
  level: 2,
  route: 'mock',
  status: 'active',
  billing_interval: 'month' as const,
  auto_renew: true,
  renews_at: '2027-01-31T00:00:00Z',
};

describe('planPageOf', () => {
  it('shows nothing to buy while everything is free, or while no plan is on sale', () => {
    expect(planPageOf(state({ free_period: true, ...paying }), prices).kind).toBe('free');
    expect(planPageOf(state(), {}).kind).toBe('closed');
    expect(planPageOf(state(), prices).kind).toBe('choose');
  });

  it('says when a cancelled plan ends, and offers no second one before that', () => {
    const on = { access: 'pro' as const, seat: true, access_ends_at: '2027-01-31T00:00:00Z' };
    const page = planPageOf(state({ kids: [kid('Omar', on), kid('Sara')] }), prices);
    expect(page).toEqual({ kind: 'ending', endsAt: '2027-01-31T00:00:00Z', names: ['Omar'] });
  });

  it('leaves a plan of another route alone', () => {
    expect(planPageOf(state({ ...paying, route: 'apple' }), prices).kind).toBe('elsewhere');
  });

  it('shows the plan that runs, also when nothing is on sale any more', () => {
    const page = planPageOf(state({ ...paying, status: 'in_grace' }), {});
    expect(page).toMatchObject({ kind: 'running', plan: { seats: 2, paymentFailed: true } });
  });
});

describe('previewChange', () => {
  const page = planPageOf(
    state({
      ...paying,
      kids: [kid('Omar', { seat: true }), kid('Sara', { seat: true }), kid('Laila')],
    }),
    prices,
  );
  if (page.kind !== 'running') throw new Error('not running');
  const now = new Date('2027-01-11T00:00:00Z');
  const preview = (...kids: string[]) =>
    previewChange(page.plan, page.kids, { interval: 'month', kids }, prices, now);

  it('charges the rest of the period for one child more', () => {
    expect(preview('Omar', 'Sara', 'Laila')).toEqual({
      kind: 'upgrade_now',
      nowCents: Math.round((50000 * 20) / 31),
      renewalCents: 150000,
      moves: 0,
    });
  });

  it('costs nothing to change a child, and counts the move', () => {
    expect(preview('Omar', 'Laila')).toEqual({
      kind: 'kids_now',
      nowCents: 0,
      renewalCents: 100000,
      moves: 1,
    });
  });

  it('waits for the renewal to pay for fewer', () => {
    expect(preview('Sara')).toMatchObject({ kind: 'at_renewal', nowCents: 0, renewalCents: 50000 });
  });
});

describe('priceOf', () => {
  it('has no price for nobody, or for a plan that is not on sale', () => {
    expect(priceOf({ kids: [], interval: 'month' }, prices)).toBeNull();
    expect(priceOf({ kids: ['a'], interval: 'year' }, prices)).toBeNull();
    expect(priceOf({ kids: ['a', 'b'], interval: 'year' }, prices)).toBe(1000000);
  });
});
