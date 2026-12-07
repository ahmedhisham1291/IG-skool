// Where the players live (app/(kid)/(study)/kid/...). The lesson screen opens them from here.
import type { Href } from 'expo-router';

export const assessmentRoutes = {
  quiz: (assessmentId: string) => `/kid/quiz/${encodeURIComponent(assessmentId)}` as Href,
  exam: (assessmentId: string) => `/kid/exam/${encodeURIComponent(assessmentId)}` as Href,
  results: (attemptId: string) => `/kid/results/${encodeURIComponent(attemptId)}` as Href,
  review: (attemptId: string) => `/kid/review/${encodeURIComponent(attemptId)}` as Href,
  home: '/kid' as Href,
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Route parameters arrive from deep links: only a well-formed id is used. */
export function idParam(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  return v && UUID.test(v) ? v.toLowerCase() : null;
}
