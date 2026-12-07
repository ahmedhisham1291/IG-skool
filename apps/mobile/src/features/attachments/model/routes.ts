// Where "Add a file" lives (app/(teacher)/(work)/teacher/attach.tsx), with what to start from.
import type { Href } from 'expo-router';

export interface AddStart {
  lessonId?: string;
  classId?: string;
  kidId?: string;
}

export const attachmentRoutes = {
  add: ({ lessonId, classId, kidId }: AddStart = {}) => {
    const query = [
      lessonId ? `lesson=${encodeURIComponent(lessonId)}` : null,
      classId ? `class=${encodeURIComponent(classId)}` : null,
      kidId ? `kid=${encodeURIComponent(kidId)}` : null,
    ].filter(Boolean);
    return `/teacher/attach${query.length > 0 ? `?${query.join('&')}` : ''}` as Href;
  },
};
