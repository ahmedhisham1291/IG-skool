// Query keys of the learn feature. Everything sits under the kid's id, so the progress screens
// and a sign-out can clear it with one call.
import { onResultsChanged } from '@/lib/resultsChanged';

export const learnKeys = {
  all: ['learn'] as const,
  kid: (kidId: string) => ['learn', kidId] as const,
  outline: (kidId: string) => ['learn', kidId, 'outline'] as const,
  lesson: (kidId: string, lessonId: string) => ['learn', kidId, 'lesson', lessonId] as const,
  goal: (kidId: string) => ['learn', kidId, 'goal'] as const,
  exam: (kidId: string) => ['learn', kidId, 'exam'] as const,
  saved: (kidId: string) => ['learn', kidId, 'saved'] as const,
  playback: (kidId: string, lessonId: string) => ['learn', kidId, 'playback', lessonId] as const,
};

// A submitted exam can complete a lesson and change its grade. The playback token is left alone,
// so a video that is open keeps playing.
onResultsChanged((queryClient) =>
  queryClient.invalidateQueries({
    queryKey: learnKeys.all,
    predicate: (query) => query.queryKey[2] !== 'playback',
  }),
);
