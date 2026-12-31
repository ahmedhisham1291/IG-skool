// Query keys of the rewards, under the kid's id.
import { onResultsChanged } from '@/lib/resultsChanged';

export const rewardKeys = {
  all: ['rewards'] as const,
  points: (kidId: string) => ['rewards', kidId, 'points'] as const,
  days: (kidId: string) => ['rewards', kidId, 'days'] as const,
};

// A quiz or an exam that was handed in can make today a day of study.
onResultsChanged((queryClient) => queryClient.invalidateQueries({ queryKey: rewardKeys.all }));
