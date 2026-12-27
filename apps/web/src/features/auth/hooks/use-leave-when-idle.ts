'use client';

// What happens at the idle limit (review E-26). The page may hold children's names, and the
// network may be down, as on a laptop that has just woken: so the page is hidden first, by a rule
// of globals.css that needs no answer from anyone, and the sign-out is tried until it goes through.

import { unstable_rethrow } from 'next/navigation';
import { useEffect, useLayoutEffect } from 'react';

const HIDDEN = 'data-idle-expired';
const RETRY_MS = 10_000;

export function useLeaveWhenIdle(expired: boolean, signOut: () => Promise<void>) {
  useLayoutEffect(() => {
    if (!expired) return;
    document.documentElement.setAttribute(HIDDEN, '');
    return () => document.documentElement.removeAttribute(HIDDEN);
  }, [expired]);

  useEffect(() => {
    if (!expired) return;
    let left = false;
    let trying = false;
    let timer: number | undefined;

    async function attempt() {
      if (left || trying) return;
      trying = true;
      window.clearTimeout(timer);
      try {
        await signOut();
        left = true;
      } catch (error) {
        // Signed out: the action's redirect opens the sign-in page.
        left = isRedirect(error);
        if (left) throw error;
        timer = window.setTimeout(() => void attempt(), RETRY_MS);
      } finally {
        trying = false;
      }
    }
    const retry = () => void attempt();
    window.addEventListener('online', retry);
    retry();
    return () => {
      left = true;
      window.clearTimeout(timer);
      window.removeEventListener('online', retry);
    };
  }, [expired, signOut]);
}

/** Whether Next.js wants the error back, as it does for a redirect. */
function isRedirect(error: unknown): boolean {
  try {
    unstable_rethrow(error);
    return false;
  } catch {
    return true;
  }
}
