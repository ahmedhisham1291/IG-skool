'use client';

import { useRouter } from 'next/navigation';

import { ErrorState } from './empty-state';

/** A page that failed to load, with Retry, which asks the server for the page again. */
function RetryError({ title, body, code }: { title: string; body: string; code?: string }) {
  const router = useRouter();
  return <ErrorState title={title} body={body} code={code} onRetry={() => router.refresh()} />;
}

export { RetryError };
