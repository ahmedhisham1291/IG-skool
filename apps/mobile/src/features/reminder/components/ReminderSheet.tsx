// The parent's choice of days and time.
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import {
  Button,
  Icon,
  Notice,
  Sheet,
  Text,
  colors,
  haptics,
  layout,
  radius,
  space,
  type ErrorWords,
} from '@/ui';
import { Minus, Plus } from '@/ui/icons';
import { EARLIEST, LATEST, moved, timeLabel, withDay, type Reminder } from '../model/reminder';

const words = strings.reminder;

function Day({ day, on, onPress }: { day: number; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityLabel={words.days[day]}
      accessibilityState={{ checked: on }}
      style={[styles.day, on && styles.dayOn]}
    >
      <Text variant="label" tone={on ? 'onInk' : 'text'}>
        {words.shortDays[day]}
      </Text>
    </Pressable>
  );
}

function StepButton(props: { up: boolean; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityRole="button"
      accessibilityLabel={props.up ? words.later : words.earlier}
      accessibilityState={{ disabled: props.disabled }}
      style={[styles.step, props.disabled && styles.off]}
    >
      <Icon icon={props.up ? Plus : Minus} />
    </Pressable>
  );
}

export interface ReminderSheetProps {
  visible: boolean;
  name: string;
  reminder: Reminder;
  onSave: (reminder: Reminder) => void;
  saving: boolean;
  error: ErrorWords | null;
  onClose: () => void;
}

/** Mount it with a key per opening: it starts from the reminder as it is. */
export function ReminderSheet(props: ReminderSheetProps) {
  const [days, setDays] = useState(props.reminder.days);
  const [minute, setMinute] = useState(props.reminder.minute);
  const step = (by: number) => {
    haptics.selection();
    setMinute((m) => moved(m, by));
  };
  return (
    <Sheet
      visible={props.visible}
      onClose={props.onClose}
      title={words.title}
      description={words.body(props.name)}
    >
      <View style={styles.body}>
        <View style={styles.days}>
          {words.days.map((label, day) => {
            const on = days.includes(day);
            return (
              <Day
                key={label}
                day={day}
                on={on}
                onPress={() => {
                  haptics.selection();
                  setDays((d) => withDay(d, day, !on));
                }}
              />
            );
          })}
        </View>
        <View style={styles.time}>
          <StepButton up={false} disabled={minute <= EARLIEST} onPress={() => step(-1)} />
          <Text variant="title" tabular align="center" style={styles.clock}>
            {timeLabel(minute)}
          </Text>
          <StepButton up disabled={minute >= LATEST} onPress={() => step(1)} />
        </View>
        <Text variant="caption" tone="textMuted">
          {words.hint}
        </Text>
        {props.error ? <Notice tone="danger" message={props.error} /> : null}
        <Button
          label={days.length === 0 ? words.saveOff : words.save}
          onPress={() => props.onSave({ days, minute })}
          loading={props.saving}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: space(4) },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: space(1) },
  day: {
    flexGrow: 1,
    minWidth: layout.tapTarget,
    minHeight: layout.tapTarget,
    borderRadius: radius.control,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOn: { backgroundColor: colors.action, borderColor: colors.action },
  time: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  clock: { flex: 1 },
  step: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: radius.control,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { opacity: 0.4 },
});
