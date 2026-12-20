import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../errors.ts';
import { ROWS_PER_REQUEST, readAllRows } from './all-rows.ts';

type Answer = { data: number[] | null; error: { code: string } | null; count: number | null };

/** A server holding `total` numbered rows that answers at most `maxRows` per request. */
function server(total: number, maxRows = ROWS_PER_REQUEST, countOf: (call: number) => number) {
  const calls: number[] = [];
  const page = async (from: number, to: number): Promise<Answer> => {
    calls.push(from);
    const end = Math.min(to + 1, from + maxRows, total);
    const data = Array.from({ length: Math.max(0, end - from) }, (_, i) => from + i);
    return { data, error: null, count: countOf(calls.length - 1) };
  };
  return { page, calls };
}

const exact = (total: number) => server(total, ROWS_PER_REQUEST, () => total);

describe('readAllRows', () => {
  it('reads a list that fits in one request, and 2,300 rows in order in three', async () => {
    const small = exact(10);
    expect((await readAllRows('test', small.page)).data).toHaveLength(10);
    expect(small.calls).toEqual([0]);
    const big = exact(2300);
    expect((await readAllRows('test', big.page)).data).toEqual(
      Array.from({ length: 2300 }, (_, i) => i),
    );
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

  it('reads again once when the list changed under it, and keeps the second read', async () => {
    // A row added between the first two pages; the second read sees 1,501 throughout.
    const moved = server(1501, ROWS_PER_REQUEST, (call) => (call === 0 ? 1500 : 1501));
    const all = await readAllRows('test', moved.page);
    expect(all.data).toHaveLength(1501);
    expect(moved.calls).toEqual([0, 1000, 0, 1000]);
  });

  it('throws the typed error when the count and the rows still disagree', async () => {
    const onIncomplete = vi.fn();
    const short = server(1500, 600, () => 1500);
    const read = readAllRows('lesson list', short.page, { onIncomplete });
    await expect(read).rejects.toBeInstanceOf(AppError);
    await expect(read).rejects.toMatchObject({ code: 'internal' });
    expect(short.calls).toEqual([0, 1000, 0, 1000]);
    expect(onIncomplete).toHaveBeenCalledTimes(1);
    expect(onIncomplete).toHaveBeenCalledWith('lesson list');
    const moving = server(1500, ROWS_PER_REQUEST, (call) => 1500 + call);
    await expect(readAllRows('test', moving.page)).rejects.toMatchObject({ code: 'internal' });
    const uncounted = server(10, ROWS_PER_REQUEST, () => null as unknown as number);
    await expect(readAllRows('test', uncounted.page)).rejects.toMatchObject({ code: 'internal' });
  });
});
