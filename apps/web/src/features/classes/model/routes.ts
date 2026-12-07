// The paths of the class pages.

export const CLASS_ROUTES = {
  admin: '/admin/classes',
  adminClass: (id: string) => `/admin/classes/${id}`,
  teacher: '/teacher/classes',
  teacherClass: (id: string) => `/teacher/classes/${id}`,
  exportCsv: (id: string) => `/teacher/classes/${id}/export`,
  attachments: (id: string) => `/teacher/classes/${id}/attachments`,
  kid: (classId: string, kidId: string) => `/teacher/classes/${classId}/kids/${kidId}`,
  attempt: (classId: string, kidId: string, attemptId: string) =>
    `/teacher/classes/${classId}/kids/${kidId}/attempts/${attemptId}`,
} as const;
