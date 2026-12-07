// The paths of the question pages.

export const QUESTION_ROUTES = {
  bank: '/admin/questions',
  newQuestion: '/admin/questions/new',
  question: (id: string) => `/admin/questions/${id}`,
  assessments: '/admin/questions/assessments',
  newAssessment: '/admin/questions/assessments/new',
  assessment: (id: string) => `/admin/questions/assessments/${id}`,
  packs: '/admin/questions/packs',
  packDownload: (lessonId: string) => `/admin/questions/packs/${lessonId}`,
  content: '/admin/content',
} as const;
