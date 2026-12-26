import { describe, expect, it } from 'vitest';
import {
  addInterval,
  billingIntentRequest,
  planChange,
  planCode,
  planCodeFor,
  prorateUpgrade,
  refundablePayments,
  webCancelRequest,
  webCheckoutRequest,
  type WebPaymentFacts,
} from './web-billing.ts';

const [A, B, C] = ['a', 'b', 'c'].map((x) => `10000000-0000-4000-8000-00000000000${x}`) as [
  string,
  string,
  string,
];
const month = (...kids: string[]) => ({ interval: 'month' as const, kids });
const year = (...kids: string[]) => ({ interval: 'year' as const, kids });
const paid = (seats: number, ...kids: string[]) => ({ ...month(...kids), seats });

describe('planCodeFor', () => {
  it('is a plan for each number of kids from 1 to 10', () => {
    expect(planCodeFor(1, 'month')).toBe('pro1.monthly');
    expect(planCodeFor(10, 'year')).toBe('pro10.yearly');
    for (let n = 1; n <= 10; n++) {
      expect(planCode.safeParse(planCodeFor(n, 'month')).success).toBe(true);
    }
    expect(planCode.safeParse('pro0.monthly').success).toBe(false);
    expect(planCode.safeParse('pro11.monthly').success).toBe(false);
  });
});

describe('planChange', () => {
  const kind = (...args: Parameters<typeof planChange>) => planChange(...args).kind;

  it('charges now for more kids than are paid for, and only adds', () => {
    expect(kind(paid(1, A), null, month(A, B))).toBe('upgrade_now');
    expect(kind(paid(1, A), null, month(B, C))).toBe('refused');
    expect(kind(paid(2, A), null, month(A, B, C))).toBe('upgrade_now');
  });
  it('waits for the renewal to pay for fewer kids or another period', () => {
    expect(kind(paid(2, A, B), null, month(B))).toBe('at_renewal');
    expect(kind(paid(1, A), null, year(A))).toBe('at_renewal');
    expect(kind(paid(1, A), null, year(A, B))).toBe('at_renewal');
    // One of two seats is empty, and the parent wants to stop paying for it.
    expect(kind(paid(2, A), null, month(A))).toBe('at_renewal');
  });
  it('changes the kids inside the plan at once', () => {
    expect(kind(paid(1, A), null, month(B))).toBe('kids_now');
    expect(kind(paid(2, A), null, month(A, B))).toBe('kids_now');
    expect(kind(paid(3, A), null, month(A, B))).toBe('kids_now');
    expect(kind(paid(2, A, B), month(A), month(A, C))).toBe('kids_now');
  });
  it('takes back a waiting change, and refuses what is already so', () => {
    expect(kind(paid(2, A, B), month(A), month(B, A))).toBe('clear_pending');
    expect(kind(paid(2, A), year(A), month(A))).toBe('clear_pending');
    expect(kind(paid(2, A, B), null, month(A, B))).toBe('refused');
    expect(kind(paid(2, A, B), month(A), month(A))).toBe('refused');
    expect(kind(paid(2, A, B), null, month())).toBe('refused');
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
      billingIntentRequest.safeParse({
        kid_ids: [A, B],
        billing_interval: 'month',
        provider: 'web',
      }).success,
    ).toBe(true);
    expect(
      billingIntentRequest.safeParse({
        kid_ids: [A],
        billing_interval: 'month',
        provider: 'web',
        amount: 1,
      }).success,
    ).toBe(false);
    expect(
      billingIntentRequest.safeParse({
        kid_ids: [A, A],
        billing_interval: 'month',
        provider: 'web',
      }).success,
    ).toBe(false);
    expect(
      billingIntentRequest.safeParse({ kid_ids: [A], billing_interval: 'month', provider: 'mock' })
        .success,
    ).toBe(false);
    expect(webCancelRequest.safeParse({ refund: true, amount_cents: 1 }).success).toBe(false);
    expect(
      webCheckoutRequest.safeParse({ intent_id: 'not an id', return_url: 'https://a.test/' })
        .success,
    ).toBe(false);
  });
});
