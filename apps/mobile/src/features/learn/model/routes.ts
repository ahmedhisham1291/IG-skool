// Where the learn screens live (app/(kid)/(study)/kid/...), and the players of W12 the lesson
// screen opens. Ids from a route are checked before use: deep links are untrusted.
import type { Href } from 'expo-router';

export const learnRoutes = {
  home: '/kid' as Href,
  section: (sectionId: string) => `/kid/section/${encodeURIComponent(sectionId)}` as Href,
  lesson: (lessonId: string) => `/kid/lesson/${encodeURIComponent(lessonId)}` as Href,
  quiz: (assessmentId: string) => `/kid/quiz/${encodeURIComponent(assessmentId)}` as Href,
  exam: (assessmentId: string) => `/kid/exam/${encodeURIComponent(assessmentId)}` as Href,
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A route parameter as an id, or null when it is not a well-formed one. */
export function routeId(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  return v && UUID.test(v) ? v.toLowerCase() : null;
}
