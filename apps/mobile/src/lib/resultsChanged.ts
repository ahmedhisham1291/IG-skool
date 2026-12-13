// A kid's results changed: an exam or quiz attempt was submitted. Features that show results
// (lesson completion, grades, attempt history) register here to refresh their own queries, so the
// feature that submits never touches another feature's query keys.

import type { QueryClient } from '@tanstack/react-query';

export type ResultsListener = (queryClient: QueryClient) => Promise<unknown>;

const listeners = new Set<ResultsListener>();

/** Adds a listener; the returned function removes it. */
export function onResultsChanged(listener: ResultsListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Tells every registered feature that results changed, and waits for their refreshes. */
export async function resultsChanged(queryClient: QueryClient): Promise<void> {
  await Promise.allSettled([...listeners].map((listener) => listener(queryClient)));
}
