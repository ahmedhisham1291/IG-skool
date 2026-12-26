import { describe, expect, it } from 'vitest';

import { mockKid, mockPlans, mockState } from './gallery-mocks';
import { formatPrice, planView } from './offer';

const ready = { free_period: false, web_payments: true };

describe('planView', () => {
  it('offers plans only with every lock open', () => {
    expect(planView(mockState(ready), mockPlans, true).kind).toBe('offer');
    expect(planView(mockState(ready), mockPlans, false).kind).toBe('closed');
    expect(planView(mockState(ready), [], true).kind).toBe('closed');
    expect(planView(mockState({ ...ready, web_payments: false }), mockPlans, true).kind).toBe(
      'closed',
    );
    expect(planView(mockState({ ...ready, web_payments: undefined }), mockPlans, true).kind).toBe(
      'closed',
    );
  });

  it('is free while the free period is on, whatever else is set', () => {
    expect(planView(mockState({ web_payments: true }), mockPlans, true)).toEqual({ kind: 'free' });
  });

  it('refuses a plan that is too small, and every plan above three children', () => {
    const refusals = (kids: number) => {
      const state = mockState({
        ...ready,
        kids: Array.from({ length: kids }, (_, i) => mockKid(i)),
      });
      const view = planView(state, mockPlans, true);
      return view.kind === 'offer' ? view.options.map((o) => o.refusal) : [];
    };
    expect(refusals(2)).toEqual(['level_too_low', null, null, null]);
    expect(new Set(refusals(4))).toEqual(new Set(['too_many_kids']));
  });

  it('never offers a second plan to a family that has one, cancelled or not', () => {
    expect(planView(mockState({ ...ready, level: 1 }), mockPlans, true)).toEqual({
      kind: 'current',
    });
    const until = '2027-01-20T10:00:00Z';
    const kids = [mockKid(1, { access: 'pro', access_ends_at: until })];
    expect(planView(mockState({ ...ready, kids }), mockPlans, true)).toEqual({
      kind: 'ending',
      until,
    });
  });
});

describe('formatPrice', () => {
  it('reads piasters as pounds, with decimals only when there are any', () => {
    expect(formatPrice(12_300, 'EGP')).toBe('EGP 123');
    expect(formatPrice(12_345, 'EGP')).toBe('EGP 123.45');
  });
});
