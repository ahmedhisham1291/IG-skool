import { describe, expect, it, vi } from 'vitest';

import { ROWS_PER_REQUEST, readAllRows } from './all-rows';

vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));

type Answer = { data: number[] | null; error: { code: string } | null; count: number | null };

/** A server holding `total` numbered rows that answers at most `maxRows` per request. */
function pages(
  total: number,
  maxRows = ROWS_PER_REQUEST,
  countOf: (from: number) => number = () => total,
) {
  const calls: number[] = [];
  const page = async (from: number, to: number): Promise<Answer> => {
    calls.push(from);
    const end = Math.min(to + 1, from + maxRows, total);
    const data = Array.from({ length: Math.max(0, end - from) }, (_, i) => from + i);
    return { data, error: null, count: countOf(from) };
  };
  return { page, calls };
}

describe('readAllRows', () => {
  it('reads one request when the rows fit, and every page when they do not', async () => {
    const small = pages(10);
    expect((await readAllRows('test', small.page)).data).toHaveLength(10);
    expect(small.calls).toEqual([0]);
    const big = pages(2500);
    const all = await readAllRows('test', big.page);
    expect(all.data).toEqual(Array.from({ length: 2500 }, (_, i) => i));
    expect(big.calls).toEqual([0, 1000, 2000]);
  });

  it('answers the first database error as it came', async () => {
    const failing = async (): Promise<Answer> => ({
      data: null,
      error: { code: '42501' },
      count: null,
    });
    expect(await readAllRows('test', failing)).toEqual({ data: null, error: { code: '42501' } });
  });

  it('throws when the rows that arrived are not the total the database counted', async () => {
    await expect(readAllRows('test', pages(1500, 600).page)).rejects.toMatchObject({
      code: 'internal',
    });
    // A row added between two pages.
    const moving = pages(1500, ROWS_PER_REQUEST, (from) => (from === 0 ? 1500 : 1501));
    await expect(readAllRows('test', moving.page)).rejects.toMatchObject({ code: 'internal' });
    // A request that did not ask for the total.
    const uncounted = pages(10, ROWS_PER_REQUEST, () => null as unknown as number);
    await expect(readAllRows('test', uncounted.page)).rejects.toMatchObject({ code: 'internal' });
  });
});
