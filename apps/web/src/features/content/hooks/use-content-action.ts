'use client';

// Run a content action from a client component: pending state, a toast for the outcome, and
// unknown failures to the logger. A dropped connection becomes a `network` failure.

import { useCallback } from 'react';

import { logger } from '@/lib/logger';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { useToast } from '@/ui/toast';
import { failed, failureMessage, type ContentResult } from '../model/result';

interface Options<T> {
  /** The toast on success; none when left out. */
  success?: string | ((data: T) => string);
  onDone?: (data: T) => void;
  /** Drop a call made while the last one still runs (creating actions). */
  exclusive?: boolean;
}

const onThrow = () => failed('network');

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
        if (result.failure === 'internal') {
          logger.error('Content action failed', { reason: result.failure });
        }
        toast({
          title: strings.content.toasts.failed,
          description: failureMessage(result.failure),
          tone: 'error',
        });
      }
      return result;
    },
    [run, success, onDone, toast],
  );

  return { run: execute, pending };
}
