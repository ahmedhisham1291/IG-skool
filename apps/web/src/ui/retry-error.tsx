'use client';

import { useRouter } from 'next/navigation';

import { ErrorState } from './empty-state';

/** A page that failed to load, with Retry, which asks the server for the page again. */
function RetryError({ title, body }: { title: string; body: string }) {
  const router = useRouter();
  return <ErrorState title={title} body={body} onRetry={() => router.refresh()} />;
}

export { RetryError };
