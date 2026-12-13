'use client';

// Call a server action from a client form: tracks the pending state, keeps the last result, and
// turns a dropped connection into a result instead of an unhandled error. A redirect thrown by
// the action still navigates. With `exclusive`, a call made while the last one is still running
// is dropped (it answers null), so a double click or a repeated Enter cannot create something
// twice. Searches, reorders and toggles leave it off: their later call must run.

import { unstable_rethrow } from 'next/navigation';
import { useCallback, useRef, useState, useTransition } from 'react';

export interface ServerActionOptions {
  exclusive?: boolean;
}

export function useServerAction<I, R>(
  action: (input: I) => Promise<R>,
  onThrow: (error: unknown) => R,
  { exclusive = false }: ServerActionOptions = {},
) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<R | null>(null);
  const running = useRef(false);

  const run = useCallback(
    (input: I) =>
      new Promise<R | null>((resolve) => {
        if (exclusive && running.current) {
          resolve(null);
          return;
        }
        running.current = true;
        startTransition(async () => {
          try {
            const next = await action(input);
            setResult(next);
            resolve(next);
          } catch (error) {
            unstable_rethrow(error);
            const next = onThrow(error);
            setResult(next);
            resolve(next);
          } finally {
            running.current = false;
          }
        });
      }),
    [action, onThrow, exclusive],
  );

  const reset = useCallback(() => setResult(null), []);
  return { run, pending, result, reset };
}
