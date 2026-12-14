'use client';

// Run a server action that returns an ActionResult from a client component: the pending state,
// a toast for the outcome (the message comes from strings.errors by code), and a dropped
// connection as a `network` failure.

import type { ErrorCode } from '@ig-skool/shared';
import { useCallback } from 'react';

import { fail, type ActionResult } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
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

const onThrow = () => fail('network');

export function useAction<I, T>(
  action: (input: I) => Promise<ActionResult<T>>,
  { success, failure, exclusive, messages }: Options<T>,
) {
  const toast = useToast();
  const { run, pending } = useServerAction(action, onThrow, { exclusive });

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
        const description = messages?.[result.code] ?? strings.errors[result.code];
        toast({ title: failure, description, tone: 'error' });
      }
      return result;
    },
    [run, success, failure, messages, toast],
  );

  return { run: execute, pending };
}
