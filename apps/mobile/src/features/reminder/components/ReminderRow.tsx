// The reminder on a child's page of the parent: when it comes, and the sheet that changes it.
import { useState } from 'react';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { Row, toast } from '@/ui';
import { BellRing } from '@/ui/icons';
import { useReminder, useSaveReminder } from '../hooks/useReminder';
import { timeLabel, type Reminder } from '../model/reminder';
import { ReminderSheet } from './ReminderSheet';

const words = strings.reminder;

/** "Sun, Tue at 6:00 pm", "Every day at 6:00 pm" or "Off". */
export function reminderLine({ days, minute }: Reminder): string {
  if (days.length === 0) return words.off;
  const when = days.length === 7 ? words.everyDay : days.map((d) => words.shortDays[d]).join(', ');
  return words.at(when, timeLabel(minute));
}

export function ReminderRowView({
  reminder,
  onPress,
}: {
  reminder: Reminder;
  onPress: () => void;
}) {
  return (
    <Row
      icon={BellRing}
      title={words.title}
      subtitle={reminderLine(reminder)}
      onPress={onPress}
      last
      testID="reminder-row"
    />
  );
}

export function ReminderRow({ kidId, name }: { kidId: string; name: string }) {
  const { data } = useReminder(kidId);
  const save = useSaveReminder(kidId);
  const [opened, setOpened] = useState(0);
  const [open, setOpen] = useState(false);
  if (!data) return null;
  return (
    <>
      <ReminderRowView
        reminder={data}
        onPress={() => {
          save.reset();
          setOpened((n) => n + 1);
          setOpen(true);
        }}
      />
      <ReminderSheet
        key={opened}
        visible={open}
        name={name}
        reminder={data}
        saving={save.isPending}
        error={save.error ? showError(save.error) : null}
        onClose={() => setOpen(false)}
        onSave={(reminder) =>
          save.mutate(reminder, {
            onSuccess: () => {
              setOpen(false);
              toast.show(reminder.days.length === 0 ? words.turnedOff : words.saved, 'success');
            },
          })
        }
      />
    </>
  );
}
