// Query keys of the progress feature, under the kid's id.
import { onResultsChanged } from '@/lib/resultsChanged';

export const progressKeys = {
  all: ['progress'] as const,
  history: (kidId: string) => ['progress', kidId, 'history'] as const,
  reports: (kidId: string) => ['progress', kidId, 'reports'] as const,
};

// A submitted attempt adds a row to the history and can change a grade.
onResultsChanged((queryClient) => queryClient.invalidateQueries({ queryKey: progressKeys.all }));
