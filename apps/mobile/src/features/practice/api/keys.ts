// Query keys of practice, under the kid's id.
import { onResultsChanged } from '@/lib/resultsChanged';

export const practiceKeys = {
  all: ['practice'] as const,
  mistakes: (kidId: string) => ['practice', kidId, 'mistakes'] as const,
  chapters: (kidId: string) => ['practice', kidId, 'chapters'] as const,
  challenge: (kidId: string) => ['practice', kidId, 'challenge'] as const,
  placement: (kidId: string) => ['practice', kidId, 'placement'] as const,
  /** `of`: a chapter, 'all' or 'challenge'. */
  round: (kidId: string, of: string) => ['practice', kidId, 'round', of] as const,
};

// A quiz that was handed in can add mistakes or take some away. A round on screen is left alone.
onResultsChanged((queryClient) =>
  queryClient.invalidateQueries({
    queryKey: practiceKeys.all,
    predicate: (query) => query.queryKey[2] !== 'round',
  }),
);
