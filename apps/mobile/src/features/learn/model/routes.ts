// Where the learn screens live (app/(kid)/(study)/kid/...). The quiz and exam players have their
// own routes in the assessments feature.
import type { Href } from 'expo-router';

export const learnRoutes = {
  home: '/kid' as Href,
  goal: '/kid/goal' as Href,
  exam: '/kid/exam-plan' as Href,
  saved: '/kid/saved' as Href,
  search: '/kid/search' as Href,
  section: (sectionId: string) => `/kid/section/${encodeURIComponent(sectionId)}` as Href,
  lesson: (lessonId: string) => `/kid/lesson/${encodeURIComponent(lessonId)}` as Href,
  /** A chapter's lesson labs in one place (docs/adr/0112). */
  chapterLab: (sectionId: string) => `/kid/chapter-lab/${encodeURIComponent(sectionId)}` as Href,
};
