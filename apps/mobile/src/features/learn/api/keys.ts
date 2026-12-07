// Query keys of the learn feature. Everything sits under the kid's id, so the progress screens
// and a sign-out can clear it with one call.
export const learnKeys = {
  all: ['learn'] as const,
  kid: (kidId: string) => ['learn', kidId] as const,
  outline: (kidId: string) => ['learn', kidId, 'outline'] as const,
  lesson: (kidId: string, lessonId: string) => ['learn', kidId, 'lesson', lessonId] as const,
  playback: (kidId: string, lessonId: string) => ['learn', kidId, 'playback', lessonId] as const,
};
