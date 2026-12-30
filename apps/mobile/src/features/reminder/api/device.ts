// The reminders this phone shows by itself: one weekly notification per day, kept by the system, so
// they come without a connection and in the phone's own time (docs/adr/0164).
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import { Platform } from 'react-native';
import { strings } from '@/strings';
import { STUDY_REMINDER, type Reminder } from '../model/reminder';

const PREFIX = 'study-reminder-';
const native = Platform.OS === 'ios' || Platform.OS === 'android';

/** One change at a time: a later one must not be undone by an earlier one that is still running. */
let last: Promise<void> = Promise.resolve();

async function replace(reminder: Reminder | null): Promise<void> {
  const planned = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    planned
      .filter((n) => n.identifier.startsWith(PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
  if (!reminder || reminder.days.length === 0) return;
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  const words = strings.reminder.push;
  for (const day of reminder.days) {
    await Notifications.scheduleNotificationAsync({
      identifier: `${PREFIX}${day}`,
      content: { title: words.title, body: words.body, data: { kind: STUDY_REMINDER } },
      trigger: {
        type: SchedulableTriggerInputTypes.WEEKLY,
        // The system counts from 1, Sunday.
        weekday: day + 1,
        hour: Math.floor(reminder.minute / 60),
        minute: reminder.minute % 60,
        channelId: 'default',
      },
    });
  }
}

/** Makes this phone's reminders exactly these; null takes them all away. */
export function planReminder(reminder: Reminder | null): Promise<void> {
  if (!native) return Promise.resolve();
  last = last.catch(() => undefined).then(() => replace(reminder));
  return last;
}
