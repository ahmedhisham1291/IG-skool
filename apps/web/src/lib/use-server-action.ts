'use client';

// Call a server action from a client form: tracks the pending state, keeps the last result, and
// turns a dropped connection into a result instead of an unhandled error. A redirect thrown by
// the action still navigates.

import { unstable_rethrow } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';

export function useServerAction<I, R>(
  action: (input: I) => Promise<R>,
  onThrow: (error: unknown) => R,
) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<R | null>(null);

  const run = useCallback(
    (input: I) =>
      new Promise<R | null>((resolve) => {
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
          }
        });
      }),
    [action, onThrow],
  );

  const reset = useCallback(() => setResult(null), []);
  return { run, pending, result, reset };
}
