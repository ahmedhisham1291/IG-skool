// Where the players live (app/(kid)/(study)/kid/...). The lesson screen opens them from here.
import type { Href } from 'expo-router';

export const assessmentRoutes = {
  quiz: (assessmentId: string) => `/kid/quiz/${encodeURIComponent(assessmentId)}` as Href,
  exam: (assessmentId: string) => `/kid/exam/${encodeURIComponent(assessmentId)}` as Href,
  results: (attemptId: string) => `/kid/results/${encodeURIComponent(attemptId)}` as Href,
  review: (attemptId: string) => `/kid/review/${encodeURIComponent(attemptId)}` as Href,
  /** The lesson that teaches a question (the learn feature's page). */
  lesson: (lessonId: string) => `/kid/lesson/${encodeURIComponent(lessonId)}` as Href,
  home: '/kid' as Href,
};

export { idParam } from '@/lib/routeParams';
