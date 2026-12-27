'use client';

import { displayCode } from '@ig-skool/shared';
import { useEffect } from 'react';

import { logger } from '@/lib/logger';
import { strings } from '@/strings';
import { ErrorState } from '@/ui/empty-state';

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('Page failed to render', { reason: error.digest, name: error.name });
  }, [error]);
  const t = strings.pages.error;
  // Next.js prints the digest in the server's log next to the error.
  const digest = error.digest?.replace(/\D/g, '').slice(0, 10);
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  return (
    <main
      id="main"
      className="mx-auto flex min-h-[60vh] w-full max-w-[640px] items-center px-6 py-12"
    >
      <ErrorState
        className="w-full"
        title={t.title}
        body={offline ? strings.errors.network : t.body}
        code={offline ? displayCode('network') : displayCode('internal', digest || undefined)}
        offline={offline}
        onRetry={reset}
      />
    </main>
  );
}
