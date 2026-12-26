// The inbox, the unread count, read marks, preferences and push tokens: the W18 SQL calls
// (NOTIFICATIONS_RPC in packages/shared).
import {
  DEFAULT_NOTIFICATIONS_PAGE,
  NOTIFICATIONS_RPC,
  NOTIFICATION_KINDS,
  notificationList,
  notificationPrefsRow,
  type NotificationPrefs,
  type NotificationRow,
  type SetNotificationPrefsArgs,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';
import { keptSessionUserId } from '@/lib/supabase';

export const INBOX_PAGE = DEFAULT_NOTIFICATIONS_PAGE;

/** A page of notifications, newest first; `before` is the created_at of the last row shown. */
export async function fetchNotifications(before: string | undefined): Promise<NotificationRow[]> {
  const result = await db().rpc(NOTIFICATIONS_RPC.list, {
    p_limit: INBOX_PAGE,
    p_kinds: [...NOTIFICATION_KINDS],
    ...(before ? { p_before: before } : {}),
  });
  return parseResult(notificationList, result, 'notifications');
}

export async function fetchUnreadCount(): Promise<number> {
  const result = await db().rpc(NOTIFICATIONS_RPC.unreadCount, {
    p_kinds: [...NOTIFICATION_KINDS],
  });
  return parseResult(z.number().int().min(0), result, 'unread count');
}

/** Marks the given notifications read, or every one when `ids` is null. */
export async function markRead(ids: string[] | null): Promise<void> {
  const result = await db().rpc(NOTIFICATIONS_RPC.markRead, ids ? { p_ids: ids } : {});
  parseResult(z.number(), result, 'mark read');
}

const DEFAULT_PREFS: NotificationPrefs = { push: true, weekly_email: true };
const prefsAnswer = z.array(notificationPrefsRow);

export async function fetchPrefs(): Promise<NotificationPrefs> {
  const result = await db().rpc(NOTIFICATIONS_RPC.getPrefs);
  return parseResult(prefsAnswer, result, 'notification prefs')[0] ?? DEFAULT_PREFS;
}

export async function savePrefs(args: SetNotificationPrefsArgs): Promise<NotificationPrefs> {
  const result = await db().rpc(NOTIFICATIONS_RPC.setPrefs, args);
  return parseResult(prefsAnswer, result, 'notification prefs')[0] ?? DEFAULT_PREFS;
}

export async function registerToken(token: string, platform: 'ios' | 'android'): Promise<void> {
  const result = await db().rpc(NOTIFICATIONS_RPC.registerPushToken, {
    p_token: token,
    p_platform: platform,
  });
  if (result.error) parseResult(z.unknown(), result, 'register push token');
}

/** Whether a session is kept on this phone: read from storage, without asking Auth. */
export async function hasKeptSession(): Promise<boolean> {
  return (await keptSessionUserId()) !== null;
}

export async function unregisterToken(token: string): Promise<void> {
  const result = await db().rpc(NOTIFICATIONS_RPC.unregisterPushToken, { p_token: token });
  parseResult(z.boolean(), result, 'unregister push token');
}
