// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useServerAction } from './use-server-action';

vi.mock('next/navigation', () => ({ unstable_rethrow: () => undefined }));

afterEach(cleanup);

function slowAction() {
  const resolvers: ((value: string) => void)[] = [];
  const action = vi.fn(
    (input: string) =>
      new Promise<string>((resolve) => {
        resolvers.push(() => resolve(`saved ${input}`));
      }),
  );
  return { action, finishAll: () => resolvers.forEach((r) => r('')) };
}

const onThrow = () => 'network';

describe('useServerAction', () => {
  it('drops a second call while an exclusive one runs, so nothing is created twice', async () => {
    const { action, finishAll } = slowAction();
    const { result } = renderHook(() => useServerAction(action, onThrow, { exclusive: true }));
    let first: Promise<string | null> = Promise.resolve(null);
    let second: Promise<string | null> = Promise.resolve(null);
    act(() => {
      first = result.current.run('one');
      second = result.current.run('one');
    });
    await expect(second).resolves.toBeNull();
    await act(async () => finishAll());
    await expect(first).resolves.toBe('saved one');
    expect(action).toHaveBeenCalledTimes(1);

    // Once it has finished, the next call runs.
    let third: Promise<string | null> = Promise.resolve(null);
    act(() => {
      third = result.current.run('two');
    });
    await act(async () => finishAll());
    await expect(third).resolves.toBe('saved two');
    expect(action).toHaveBeenCalledTimes(2);
  });

  it('runs every call when not exclusive (searches, reorders)', async () => {
    const { action, finishAll } = slowAction();
    const { result } = renderHook(() => useServerAction(action, onThrow));
    act(() => {
      void result.current.run('a');
      void result.current.run('ab');
    });
    await act(async () => finishAll());
    expect(action).toHaveBeenCalledTimes(2);
  });
});
