'use client';

// Run a people action from the page: the kit's useAction (pending state and a toast for the
// outcome), and a page refresh on success so the server data shows the change.

import type { ErrorCode } from '@ig-skool/shared';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import type { ActionResult } from '@/lib/results';
import { strings } from '@/strings';
import { useAction } from '@/ui/use-action';

export function useAdminAction<I>(
  action: (input: I) => Promise<ActionResult>,
  success: string,
  messages?: Partial<Record<ErrorCode, string>>,
) {
  const router = useRouter();
  const { run, pending } = useAction(action, {
    success,
    failure: strings.people.toasts.failed,
    messages,
  });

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
