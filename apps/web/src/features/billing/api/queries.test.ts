import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
let signedIn = true;
vi.mock('@/lib/data/parent-client', () => ({
  parentClient: async () => {
    if (!signedIn) throw new AppError('unauthenticated');
    return { supabase: {} };
  },
}));
const callFunction = vi.fn<(client: unknown, name: string, body: unknown) => Promise<unknown>>();
vi.mock('@/lib/supabase/functions', () => ({
  callFunction: (client: unknown, name: string, body: unknown) => callFunction(client, name, body),
}));
const { isFreeNow } = await import('./queries');

beforeEach(() => {
  signedIn = true;
  callFunction.mockReset();
});

describe('isFreeNow', () => {
  it('reads the free period from the server, on every call', async () => {
    callFunction.mockResolvedValueOnce({ role: 'parent', free_period: true });
    await expect(isFreeNow()).resolves.toBe(true);
    callFunction.mockResolvedValueOnce({ role: 'parent', free_period: false });
    await expect(isFreeNow()).resolves.toBe(false);
    expect(callFunction).toHaveBeenCalledWith({}, 'billing-state', {});
  });

  it('refuses everyone who is not a parent with a strong session, before any call', async () => {
    signedIn = false;
    await expect(isFreeNow()).rejects.toMatchObject({ code: 'unauthenticated' });
    expect(callFunction).not.toHaveBeenCalled();
  });

  it("refuses a kid's answer", async () => {
    callFunction.mockResolvedValue({ role: 'kid', access: 'open', ends_at: null });
    await expect(isFreeNow()).rejects.toMatchObject({ code: 'forbidden' });
  });
});
