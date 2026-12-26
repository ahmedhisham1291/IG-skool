// Invented billing states for the gallery and the tests. The prices are made up on purpose.
import type { ParentBillingState } from '@ig-skool/shared';

import type { Plan } from './offer';

const id = (n: number) => `7c0c0000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export function mockKid(
  n: number,
  over: Partial<ParentBillingState['kids'][number]> = {},
): ParentBillingState['kids'][number] {
  return {
    id: id(n),
    first_name: n === 1 ? 'Omar' : 'Laila',
    access: 'none',
    open: false,
    free_until: null,
    access_ends_at: null,
    ...over,
  };
}

export function mockState(over: Partial<ParentBillingState> = {}): ParentBillingState {
  return {
    role: 'parent',
    free_period: true,
    level: 0,
    route: null,
    status: null,
    renews_at: null,
    pending_level: null,
    level_needed: 2,
    free_weeks_left: 1,
    max_kids: 8,
    web_payments: false,
    kids: [mockKid(1), mockKid(2)],
    ...over,
  };
}

const plan = (level: number, interval: 'month' | 'year', priceCents: number): Plan => ({
  code: `pro${level}.${interval}ly`,
  level,
  interval,
  priceCents,
  currency: 'EGP',
});

export const mockPlans: Plan[] = [
  plan(1, 'month', 12_300),
  plan(2, 'month', 23_400),
  plan(2, 'year', 234_000),
  plan(3, 'month', 34_500),
];
