'use client';

// Run a people action from the page: the kit's useAction (pending state and a toast for the
// outcome), and a page refresh on success so the server data shows the change.

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';
import { useAction } from '@/ui/use-action';

export function useAdminAction<I>(action: (input: I) => Promise<ActionResult>, success: string) {
  const router = useRouter();
  const { run, pending } = useAction(action, { success, failure: strings.people.toasts.failed });

  const execute = useCallback(
    async (input: I) => {
      const result = await run(input);
      if (result?.ok) router.refresh();
      return result;
    },
    [run, router],
  );

  return { run: execute, pending };
}
