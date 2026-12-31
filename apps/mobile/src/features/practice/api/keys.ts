// Query keys of practice, under the kid's id.
import { onResultsChanged } from '@/lib/resultsChanged';

export const practiceKeys = {
  all: ['practice'] as const,
  mistakes: (kidId: string) => ['practice', kidId, 'mistakes'] as const,
  challenge: (kidId: string) => ['practice', kidId, 'challenge'] as const,
  placement: (kidId: string) => ['practice', kidId, 'placement'] as const,
  round: (kidId: string) => ['practice', kidId, 'round'] as const,
};

// A quiz that was handed in can add mistakes or take some away. A round on screen is left alone.
onResultsChanged((queryClient) =>
  queryClient.invalidateQueries({
    queryKey: practiceKeys.all,
    predicate: (query) => query.queryKey[2] !== 'round',
  }),
);
