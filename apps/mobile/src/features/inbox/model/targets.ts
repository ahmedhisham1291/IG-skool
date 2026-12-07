// Where a notification opens, from its kind and the ids in its data. Ids come from the
// server's notification row or a push, and are checked by the shared schema before use.
import type { NotificationData, NotificationKind } from '@ig-skool/shared';
import type { Href } from 'expo-router';
import { assessmentRoutes } from '@/features/assessments';
import { familyRoutes } from '@/features/family';
import type { InboxRole } from './types';

/** W08's lesson page; it opens on the lesson's files when the lesson has new ones. */
const kidLesson = (lessonId: string) => `/kid/lesson/${encodeURIComponent(lessonId)}` as Href;

function kidTarget(kind: NotificationKind, data: NotificationData): Href | null {
  if (kind === 'exam_result' && data.attempt_id) return assessmentRoutes.results(data.attempt_id);
  if (data.lesson_id) return kidLesson(data.lesson_id);
  return null;
}

function parentTarget(kind: NotificationKind, data: NotificationData): Href | null {
  if (!data.kid_id) return null;
  if (kind === 'exam_result' && data.attempt_id) {
    return familyRoutes.review(data.kid_id, data.attempt_id);
  }
  return familyRoutes.kid(data.kid_id);
}

/** The screen to open, or null to stay in the inbox. */
export function notificationTarget(
  role: InboxRole,
  kind: NotificationKind,
  data: NotificationData,
): Href | null {
  if (role === 'kid') return kidTarget(kind, data);
  if (role === 'parent') return parentTarget(kind, data);
  return null;
}

/** The inbox of each role, where a push without a better target lands. */
export const inboxRoutes: Record<InboxRole, Href> = {
  kid: '/kid/inbox' as Href,
  parent: '/parent/inbox' as Href,
  teacher: '/teacher/inbox' as Href,
};
