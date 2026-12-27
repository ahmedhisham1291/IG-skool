'use client';

// Run a server action that returns an ActionResult from a client component: the pending state,
// a toast for the outcome (the message comes from strings.errors by code), and a dropped
// connection as a `network` failure (results.ts, failureOfThrow).

import type { ErrorCode } from '@ig-skool/shared';
import { useCallback } from 'react';

import { shownFailure } from '@/lib/errors';
import { failureOfThrow, type ActionResult } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { useToast } from './toast';

interface Options<T> {
  /** The toast on success; none when left out. */
  success?: string | ((data: T) => string);
  /** The toast title on failure; the description is the message for the code. */
  failure: string;
  /** Drop a call made while the last one still runs (creating actions). */
  exclusive?: boolean;
  /** Words for a failure code that mean more here than the general ones of strings.errors. */
  messages?: Partial<Record<ErrorCode, string>>;
}

export function useAction<I, T>(
  action: (input: I) => Promise<ActionResult<T>>,
  { success, failure, exclusive, messages }: Options<T>,
) {
  const toast = useToast();
  const { run, pending } = useServerAction(action, failureOfThrow, { exclusive });

  const execute = useCallback(
    async (input: I): Promise<ActionResult<T> | null> => {
      const result = await run(input);
      if (!result) return null;
      if (result.ok) {
        if (success) {
          const title = typeof success === 'function' ? success(result.data) : success;
          toast({ title, tone: 'success' });
        }
      } else {
        const { message, code } = shownFailure(result, messages?.[result.code]);
        toast({ title: failure, description: message, code, tone: 'error' });
      }
      return result;
    },
    [run, success, failure, messages, toast],
  );

  return { run: execute, pending };
}
