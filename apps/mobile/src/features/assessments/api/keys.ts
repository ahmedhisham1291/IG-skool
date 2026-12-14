// Query keys of the assessments feature.
export const assessmentKeys = {
  all: ['assessments'] as const,
  start: (assessmentId: string, mode: 'start' | 'resume' = 'start') =>
    ['assessments', 'start', assessmentId, mode] as const,
  examIntro: (assessmentId: string) => ['assessments', 'exam-intro', assessmentId] as const,
  saved: (attemptId: string) => ['assessments', 'saved', attemptId] as const,
  review: (attemptId: string) => ['assessments', 'review', attemptId] as const,
};
