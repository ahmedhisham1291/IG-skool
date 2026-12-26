// The routes of the content tools.

import { LAB_PATH_PREFIX } from '@/lib/security-headers';
import type { LessonSection } from './lesson-hub';

const ROOT = '/admin/content';

export const contentPaths = {
  root: ROOT,
  /** A subject, or only one of its books (docs/adr/0108). */
  subject: (id: string, book?: string | null) =>
    book ? `${ROOT}/${id}?book=${encodeURIComponent(book)}` : `${ROOT}/${id}`,
  lesson: (id: string) => `${ROOT}/lessons/${id}`,
  /** One section of the lesson page; the overview is the lesson's own address. */
  lessonSection: (id: string, section: LessonSection) =>
    section === 'overview' ? `${ROOT}/lessons/${id}` : `${ROOT}/lessons/${id}/${section}`,
  preview: (id: string) => `${ROOT}/lessons/${id}/preview`,
  /** A bundled lab, served alone with its own strict policy (lib/security-headers.ts). */
  lab: (slug: string) => `${LAB_PATH_PREFIX}${encodeURIComponent(slug)}`,
} as const;
