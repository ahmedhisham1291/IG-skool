// The routes of the content tools.

const ROOT = '/admin/content';

export const contentPaths = {
  root: ROOT,
  subject: (id: string) => `${ROOT}/${id}`,
  lesson: (id: string) => `${ROOT}/lessons/${id}`,
  preview: (id: string) => `${ROOT}/lessons/${id}/preview`,
} as const;
