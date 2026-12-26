import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
let signedIn = true;
let onSale: { code: string; price_cents: number }[] = [];
const from = vi.fn(() => {
  const answer = Promise.resolve({ data: onSale, error: null });
  return { select: () => ({ eq: () => ({ not: () => answer }) }) };
});
vi.mock('@/lib/data/parent-client', () => ({
  parentClient: async () => {
    if (!signedIn) throw new AppError('unauthenticated');
    return { supabase: { from } };
  },
}));
const callFunction = vi.fn<(client: unknown, name: string, body: unknown) => Promise<unknown>>();
vi.mock('@/lib/supabase/functions', () => ({
  callFunction: (client: unknown, name: string, body: unknown) => callFunction(client, name, body),
}));
const { getPlanPage } = await import('./queries');

const parent = { role: 'parent', free_period: false, level: 0, kids: [] };

beforeEach(() => {
  signedIn = true;
  onSale = [];
  callFunction.mockReset();
  from.mockClear();
});

describe('getPlanPage', () => {
  it('is free while the free period is on, and does not even read a price', async () => {
    onSale = [{ code: 'pro1.monthly', price_cents: 50000 }];
    callFunction.mockResolvedValue({ ...parent, free_period: true });
    await expect(getPlanPage()).resolves.toEqual({ kind: 'free' });
    expect(callFunction).toHaveBeenCalledWith(expect.anything(), 'billing-state', {});
    expect(from).not.toHaveBeenCalled();
  });

  it('sells nothing until a plan is on sale', async () => {
    callFunction.mockResolvedValue(parent);
    await expect(getPlanPage()).resolves.toEqual({ kind: 'closed' });
    onSale = [{ code: 'pro1.monthly', price_cents: 50000 }];
    await expect(getPlanPage()).resolves.toMatchObject({
      kind: 'choose',
      prices: { 'pro1.monthly': 50000 },
    });
  });

  it('refuses everyone who is not a parent with a strong session, before any call', async () => {
    signedIn = false;
    await expect(getPlanPage()).rejects.toMatchObject({ code: 'unauthenticated' });
    expect(callFunction).not.toHaveBeenCalled();
  });

  it("refuses a kid's answer", async () => {
    callFunction.mockResolvedValue({ role: 'kid', access: 'open', ends_at: null });
    await expect(getPlanPage()).rejects.toMatchObject({ code: 'forbidden' });
  });
});
