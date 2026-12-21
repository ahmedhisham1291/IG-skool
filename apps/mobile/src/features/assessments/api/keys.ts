// Query keys of the assessments feature.
export const assessmentKeys = {
  all: ['assessments'] as const,
  start: (assessmentId: string, mode: 'start' | 'resume' = 'start') =>
    ['assessments', 'start', assessmentId, mode] as const,
  examIntro: (assessmentId: string) => ['assessments', 'exam-intro', assessmentId] as const,
  /** The assessments that draw new questions on each try (docs/adr/0115, D-25). */
  freshQuestions: () => ['assessments', 'fresh-questions'] as const,
  saved: (attemptId: string) => ['assessments', 'saved', attemptId] as const,
  review: (attemptId: string) => ['assessments', 'review', attemptId] as const,
};
