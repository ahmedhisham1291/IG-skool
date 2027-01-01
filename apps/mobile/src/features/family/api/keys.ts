// Query keys of the family feature. A sign-out clears the whole cache, so no user id is needed.
export const familyKeys = {
  all: ['family'] as const,
  kids: () => ['family', 'kids'] as const,
  consent: () => ['family', 'consent'] as const,
  kid: (kidId: string) => ['family', 'kid', kidId] as const,
  sections: (kidId: string) => ['family', 'kid', kidId, 'sections'] as const,
  lessons: (kidId: string) => ['family', 'kid', kidId, 'lessons'] as const,
  placements: (kidId: string) => ['family', 'kid', kidId, 'placements'] as const,
  unitTests: (kidId: string) => ['family', 'kid', kidId, 'unit-tests'] as const,
  attempts: (kidId: string) => ['family', 'kid', kidId, 'attempts'] as const,
  kidConsent: (kidId: string) => ['family', 'kid', kidId, 'consent'] as const,
  device: (kidId: string) => ['family', 'kid', kidId, 'device'] as const,
  /** The code on show, in memory only; never fetched. */
  code: (kidId: string) => ['family', 'kid', kidId, 'code'] as const,
  timeSpent: (kidId: string) => ['family', 'kid', kidId, 'time-spent'] as const,
  schoolYear: (kidId: string) => ['family', 'kid', kidId, 'school-year'] as const,
};
