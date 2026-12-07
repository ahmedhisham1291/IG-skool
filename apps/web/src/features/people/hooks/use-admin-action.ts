'use client';

// Run a people action from the page: pending state, a toast for the outcome, and a page refresh
// on success so the server data shows the change.

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { unreachable, type ActionResult } from '@/lib/action-result';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { useToast } from '@/ui/toast';

export function useAdminAction<I>(action: (input: I) => Promise<ActionResult>, success: string) {
  const toast = useToast();
  const router = useRouter();
  const { run, pending } = useServerAction(action, unreachable);

  const execute = useCallback(
    async (input: I): Promise<ActionResult | null> => {
      const result = await run(input);
      if (!result) return null;
      if (result.ok) {
        toast({ title: success, tone: 'success' });
        router.refresh();
      } else {
        toast({
          title: strings.people.toasts.failed,
          description: strings.errors[result.code],
          tone: 'error',
        });
      }
      return result;
    },
    [run, success, toast, router],
  );

  return { run: execute, pending };
}
