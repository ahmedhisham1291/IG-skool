'use client';

// Run a content action from a client component: pending state, and a toast for the outcome with
// the code of a failure. A dropped connection becomes a `network` failure.

import { useCallback } from 'react';

import { codeOfThrow } from '@/lib/errors';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { useToast } from '@/ui/toast';
import { failed, showFailed, type ContentResult } from '../model/result';

interface Options<T> {
  /** The toast on success; none when left out. */
  success?: string | ((data: T) => string);
  onDone?: (data: T) => void;
  /** Drop a call made while the last one still runs (creating actions). */
  exclusive?: boolean;
}

const onThrow = (error: unknown) => failed(codeOfThrow(error));

export function useContentAction<I, T>(
  action: (input: I) => Promise<ContentResult<T>>,
  { success, onDone, exclusive }: Options<T> = {},
) {
  const toast = useToast();
  const { run, pending } = useServerAction(action, onThrow, { exclusive });

  const execute = useCallback(
    async (input: I): Promise<ContentResult<T> | null> => {
      const result = await run(input);
      if (!result) return null;
      if (result.ok) {
        if (success) {
          const title = typeof success === 'function' ? success(result.data) : success;
          toast({ title, tone: 'success' });
        }
        onDone?.(result.data);
      } else {
        const { message, code } = showFailed(result);
        toast({
          title: strings.content.toasts.failed,
          description: message,
          code,
          tone: 'error',
        });
      }
      return result;
    },
    [run, success, onDone, toast],
  );

  return { run: execute, pending };
}
