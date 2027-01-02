// Query keys of labs, under the kid's id.
export const labKeys = {
  kid: (kidId: string) => ['labs', kidId] as const,
  ofQuiz: (assessmentId: string) => ['labs', 'quiz', assessmentId] as const,
};
