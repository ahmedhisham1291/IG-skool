// Where the teacher's screens live: the Classes tab at /teacher, the rest in
// app/(teacher)/(work)/teacher/..., over the tabs.
import type { Href } from 'expo-router';

export const teachingRoutes = {
  home: '/teacher' as Href,
  class: (classId: string) => `/teacher/class/${encodeURIComponent(classId)}` as Href,
  kid: (kidId: string) => `/teacher/kid/${encodeURIComponent(kidId)}` as Href,
  review: (attemptId: string) => `/teacher/review/${encodeURIComponent(attemptId)}` as Href,
};
