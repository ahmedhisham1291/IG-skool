import { describe, expect, it } from 'vitest';
import {
  addInterval,
  billingIntentRequest,
  planChange,
  prorateUpgrade,
  purchaseRefusal,
  refundablePayments,
  webCancelRequest,
  webCheckoutRequest,
  type WebPaymentFacts,
} from './web-billing.ts';

const plan = (level: number, interval: 'month' | 'year') => ({
  code: `pro${level}.${interval === 'month' ? 'monthly' : 'yearly'}`,
  level,
  interval,
});

describe('purchaseRefusal', () => {
  it('needs a level that covers every kid, and at most 3 kids', () => {
    expect(purchaseRefusal(0, 1)).toBeNull();
    expect(purchaseRefusal(1, 1)).toBeNull();
    expect(purchaseRefusal(2, 1)).toBe('level_too_low');
    expect(purchaseRefusal(2, 3)).toBeNull();
    expect(purchaseRefusal(4, 3)).toBe('too_many_kids');
  });
});

describe('planChange', () => {
  it('moves up at once in the same period', () => {
    expect(planChange(plan(1, 'month'), null, plan(2, 'month'), 2)).toEqual({
      kind: 'upgrade_now',
    });
  });
  it('waits for the renewal to move down or to change the period', () => {
    expect(planChange(plan(2, 'month'), null, plan(1, 'month'), 1).kind).toBe('at_renewal');
    expect(planChange(plan(1, 'month'), null, plan(1, 'year'), 1).kind).toBe('at_renewal');
    expect(planChange(plan(1, 'month'), null, plan(2, 'year'), 1).kind).toBe('at_renewal');
  });
  it('refuses a level below the number of kids, and more than 3 kids', () => {
    expect(planChange(plan(2, 'month'), null, plan(1, 'month'), 2)).toEqual({
      kind: 'refused',
      code: 'level_too_low',
    });
    expect(planChange(plan(3, 'month'), null, plan(3, 'year'), 4)).toEqual({
      kind: 'refused',
      code: 'too_many_kids',
    });
  });
  it('takes back a waiting change, and refuses a change to what is already there', () => {
    expect(planChange(plan(2, 'month'), 'pro1.monthly', plan(2, 'month'), 1).kind).toBe(
      'clear_pending',
    );
    expect(planChange(plan(2, 'month'), null, plan(2, 'month'), 1).kind).toBe('refused');
    expect(planChange(plan(2, 'month'), 'pro1.monthly', plan(1, 'month'), 1).kind).toBe('refused');
  });
});

describe('addInterval', () => {
  it('keeps the last day of a shorter month, as Postgres does', () => {
    expect(addInterval(new Date('2027-03-31T10:00:00Z'), 'month', -1).toISOString()).toBe(
      '2027-02-28T10:00:00.000Z',
    );
    expect(addInterval(new Date('2027-01-31T10:00:00Z'), 'month', 1).toISOString()).toBe(
      '2027-02-28T10:00:00.000Z',
    );
    expect(addInterval(new Date('2028-02-29T00:00:00Z'), 'year', 1).toISOString()).toBe(
      '2029-02-28T00:00:00.000Z',
    );
    expect(addInterval(new Date('2027-01-15T00:00:00Z'), 'month', -1).toISOString()).toBe(
      '2026-12-15T00:00:00.000Z',
    );
  });
});

describe('prorateUpgrade', () => {
  const periodEnd = new Date('2027-01-31T00:00:00Z');
  it('charges the price difference for the unused part of the period', () => {
    // 31-day month, 20 days left: 50,000 x 20 / 31.
    const now = new Date('2027-01-11T00:00:00Z');
    expect(
      prorateUpgrade({
        fromPriceCents: 50000,
        toPriceCents: 100000,
        interval: 'month',
        periodEnd,
        now,
      }),
    ).toBe(Math.round((50000 * 20) / 31));
  });
  it('charges the whole difference at the start and nothing after the end', () => {
    const base = { fromPriceCents: 50000, toPriceCents: 150000, interval: 'month' as const };
    expect(prorateUpgrade({ ...base, periodEnd, now: new Date('2026-12-31T00:00:00Z') })).toBe(
      100000,
    );
    expect(prorateUpgrade({ ...base, periodEnd, now: new Date('2026-12-01T00:00:00Z') })).toBe(
      100000,
    );
    expect(prorateUpgrade({ ...base, periodEnd, now: periodEnd })).toBe(0);
    expect(prorateUpgrade({ ...base, periodEnd, now: new Date('2027-01-30T23:59:59.999Z') })).toBe(
      1,
    );
  });
  it('never charges for a move to a cheaper plan', () => {
    expect(
      prorateUpgrade({
        fromPriceCents: 100000,
        toPriceCents: 50000,
        interval: 'month',
        periodEnd,
        now: new Date('2027-01-11T00:00:00Z'),
      }),
    ).toBe(0);
  });
});

describe('refundablePayments', () => {
  const pay = (over: Partial<WebPaymentFacts>): WebPaymentFacts => ({
    ref: 'first',
    kind: 'first',
    interval: 'month',
    paid_at: '2027-01-01T00:00:00Z',
    refunded_at: null,
    amount_cents: 50000,
    ...over,
  });
  const day = (d: number) => new Date(Date.UTC(2027, 0, 1 + d));

  it('refunds a first payment within 14 days, with the upgrades after it', () => {
    const up = pay({ ref: 'up', kind: 'upgrade', paid_at: '2027-01-05T00:00:00Z' });
    expect(refundablePayments([up, pay({})], day(14)).map((p) => p.ref)).toEqual(['first', 'up']);
    expect(refundablePayments([pay({})], new Date(day(14).getTime() + 1))).toEqual([]);
  });
  it('refunds a yearly renewal but not a monthly one', () => {
    const yearly = pay({ ref: 'r', kind: 'renewal', interval: 'year' });
    const monthly = pay({ ref: 'm', kind: 'renewal', interval: 'month' });
    const old = pay({ paid_at: '2026-01-01T00:00:00Z', interval: 'year' });
    expect(refundablePayments([old, yearly], day(3)).map((p) => p.ref)).toEqual(['r']);
    expect(refundablePayments([old, monthly], day(3))).toEqual([]);
  });
  it('gives nothing twice and nothing without a payment', () => {
    expect(refundablePayments([pay({ refunded_at: '2027-01-02T00:00:00Z' })], day(3))).toEqual([]);
    expect(refundablePayments([], day(3))).toEqual([]);
  });
});

describe('requests', () => {
  it('refuse unknown fields, amounts and plan ids from the client', () => {
    expect(
      billingIntentRequest.safeParse({ plan_code: 'pro2.monthly', provider: 'web' }).success,
    ).toBe(true);
    expect(
      billingIntentRequest.safeParse({ plan_code: 'pro2.monthly', provider: 'web', amount: 1 })
        .success,
    ).toBe(false);
    expect(
      billingIntentRequest.safeParse({ plan_code: 'pro4.monthly', provider: 'web' }).success,
    ).toBe(false);
    expect(
      billingIntentRequest.safeParse({ plan_code: 'pro1.monthly', provider: 'mock' }).success,
    ).toBe(false);
    expect(webCancelRequest.safeParse({ refund: true, amount_cents: 1 }).success).toBe(false);
    expect(
      webCheckoutRequest.safeParse({ intent_id: 'not an id', return_url: 'https://a.test/' })
        .success,
    ).toBe(false);
  });
});
