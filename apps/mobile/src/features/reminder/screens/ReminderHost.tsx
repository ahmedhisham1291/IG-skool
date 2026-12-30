// Mounted once in the kid's layout: keeps this phone's reminders as the parent chose them. They are
// read again whenever the app comes to the front, and taken away when the kid is signed out.
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { toAppError } from '@ig-skool/shared';
import { useCurrentUserId } from '@/features/auth';
import { logger } from '@/lib/logger';
import { planReminder } from '../api/device';
import { useReminder } from '../hooks/useReminder';
import type { Reminder } from '../model/reminder';

function plan(reminder: Reminder | null): void {
  planReminder(reminder).catch((error: unknown) => {
    logger.error('Study reminder not planned', { reason: toAppError(error).code });
  });
}

export function ReminderHost() {
  const { data, dataUpdatedAt, refetch } = useReminder(useCurrentUserId() ?? '');
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refetch();
    });
    return () => subscription.remove();
  }, [refetch]);
  // `dataUpdatedAt`: after each read, since the permission may have changed though the plan did not.
  useEffect(() => {
    if (data) plan(data);
  }, [data, dataUpdatedAt]);
  useEffect(() => () => plan(null), []);
  return null;
}
