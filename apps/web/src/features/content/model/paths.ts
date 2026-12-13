// The routes of the content tools.

import { LAB_PATH_PREFIX } from '@/lib/security-headers';

const ROOT = '/admin/content';

export const contentPaths = {
  root: ROOT,
  subject: (id: string) => `${ROOT}/${id}`,
  lesson: (id: string) => `${ROOT}/lessons/${id}`,
  preview: (id: string) => `${ROOT}/lessons/${id}/preview`,
  /** A bundled lab, served alone with its own strict policy (lib/security-headers.ts). */
  lab: (slug: string) => `${LAB_PATH_PREFIX}${encodeURIComponent(slug)}`,
} as const;
