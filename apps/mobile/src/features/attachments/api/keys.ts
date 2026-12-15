// Query keys of the attachments feature: one list per lesson, class or kid.
import type { AttachmentFilter } from './attachments';

export const attachmentKeys = {
  all: ['attachments'] as const,
  list: (filter: AttachmentFilter) => ['attachments', 'list', filter] as const,
  lessons: ['attachments', 'lessons'] as const,
  targets: (teacherId: string) => ['attachments', 'targets', teacherId] as const,
  /** The bytes of one open file: outside `all`, so refreshing the lists does not download it. */
  file: (attachmentId: string) => ['attachment-file', attachmentId] as const,
};
