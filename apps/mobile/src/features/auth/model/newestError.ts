/** What this needs of a TanStack mutation: when it was sent last, and its failure. */
export interface Call {
  submittedAt: number;
  error: Error | null;
}

/**
 * The error of the call sent last, for a screen with one notice and more than one call. An older
 * call's error says nothing any more once another one was sent (review D-35).
 */
export function newestError(first: Call, ...others: Call[]): Error | null {
  return others.reduce((a, b) => (b.submittedAt > a.submittedAt ? b : a), first).error;
}
