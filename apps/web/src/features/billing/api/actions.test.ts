// What leaves the website when a parent pays: the kids and the period, never a price or a plan.
import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
let origin: string | null = 'https://web.test';
vi.mock('next/headers', () => ({ headers: async () => ({ get: () => origin }) }));
vi.mock('@/lib/data/parent-client', () => ({ parentClient: async () => ({ supabase: {} }) }));
const callFunction = vi.fn<(client: unknown, name: string, body: unknown) => Promise<unknown>>();
vi.mock('@/lib/supabase/functions', () => ({
  callFunction: (client: unknown, name: string, body: unknown) => callFunction(client, name, body),
}));
const { cancelPlan, changePlan, startCheckout } = await import('./actions');

const KID = '10000000-0000-4000-8000-000000000001';
const choice = { kidIds: [KID], interval: 'month' as const };

beforeEach(() => {
  origin = 'https://web.test';
  callFunction.mockReset();
});

describe('startCheckout', () => {
  it('makes an intent for the chosen kids and answers the page of the provider', async () => {
    callFunction
      .mockResolvedValueOnce({ intent_id: KID })
      .mockResolvedValueOnce({ checkout_url: 'https://pay.test/abc' });
    expect(await startCheckout(choice)).toEqual({
      ok: true,
      data: { url: 'https://pay.test/abc' },
    });
    expect(callFunction).toHaveBeenNthCalledWith(1, {}, 'billing-intent', {
      kid_ids: [KID],
      billing_interval: 'month',
      provider: 'web',
    });
    expect(callFunction).toHaveBeenNthCalledWith(2, {}, 'web-checkout', {
      intent_id: KID,
      return_url: 'https://web.test/family/plan?paid=1',
    });
  });

  it('never sends a parent to an address that is not a secure page', async () => {
    for (const url of ['http://pay.test/abc', 'javascript:alert(1)']) {
      callFunction
        .mockResolvedValueOnce({ intent_id: KID })
        .mockResolvedValueOnce({ checkout_url: url });
      expect(await startCheckout(choice)).toEqual({ ok: false, code: 'internal' });
    }
  });

  it('answers the code of a refusal', async () => {
    callFunction.mockRejectedValue(new AppError('not_configured'));
    expect(await startCheckout(choice)).toEqual({ ok: false, code: 'not_configured' });
  });
});

describe('changePlan and cancelPlan', () => {
  it('send the choice, and a refund only when it is asked for', async () => {
    callFunction.mockResolvedValue({});
    await changePlan(choice);
    expect(callFunction).toHaveBeenLastCalledWith({}, 'web-change-plan', {
      kid_ids: [KID],
      billing_interval: 'month',
    });
    await cancelPlan({ refund: false });
    expect(callFunction).toHaveBeenLastCalledWith({}, 'web-cancel', { refund: false });
  });

  it('answers when the moves are used up', async () => {
    callFunction.mockRejectedValue(new AppError('seat_moves_used'));
    expect(await changePlan(choice)).toEqual({ ok: false, code: 'seat_moves_used' });
  });
});
