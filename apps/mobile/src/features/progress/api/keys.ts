// Query keys of the progress feature, under the kid's id.
export const progressKeys = {
  all: ['progress'] as const,
  history: (kidId: string) => ['progress', kidId, 'history'] as const,
};
