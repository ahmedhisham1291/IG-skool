// What a tapped push does: which screen opens and which notification is marked read.
import type { Href } from 'expo-router';
import { learnRoutes } from '@/features/learn';
import { isStudyReminder } from '@/features/reminder';
import { readPushData } from './rows';
import { inboxRoutes, notificationTarget } from './targets';
import type { InboxRole } from './types';

export interface PushAction {
  href: Href;
  /** The inbox row to mark read; null when the push is not one of ours. */
  notificationId: string | null;
}

export function pushAction(role: InboxRole, data: unknown): PushAction {
  if (isStudyReminder(data))
    return { href: role === 'kid' ? learnRoutes.home : inboxRoutes[role], notificationId: null };
  const push = readPushData(data);
  if (!push) return { href: inboxRoutes[role], notificationId: null };
  return {
    href: notificationTarget(role, push.kind, push) ?? inboxRoutes[role],
    notificationId: push.notification_id,
  };
}

/** Remembers which pushes were handled, so the cold-start push is not opened twice. */
export function createSeenSet(limit = 50) {
  const seen: string[] = [];
  return {
    /** True the first time an id is seen. */
    first(id: string): boolean {
      if (seen.includes(id)) return false;
      seen.push(id);
      if (seen.length > limit) seen.shift();
      return true;
    },
  };
}
