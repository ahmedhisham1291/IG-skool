// The paths of the attachments pages.

export const ATTACHMENT_ROUTES = {
  list: (classId: string, lessonId?: string) =>
    `/teacher/classes/${classId}/attachments${lessonId ? `?lesson=${lessonId}` : ''}`,
  open: (classId: string, attachmentId: string) =>
    `/teacher/classes/${classId}/attachments/${attachmentId}`,
} as const;
