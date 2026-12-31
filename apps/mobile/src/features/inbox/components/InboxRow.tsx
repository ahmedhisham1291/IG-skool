// One notification: what kind, its title and text, when; unread ones carry a dot.
import type { NotificationKind, NotificationRow } from '@ig-skool/shared';
import type { LucideIcon } from 'lucide-react-native';
import {
  BookOpen,
  ClipboardCheck,
  Gift,
  KeyRound,
  Paperclip,
  ShieldCheck,
  Smartphone,
  UserPlus,
} from '@/ui/icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Icon, Text, colors, fonts, layout, radius, space } from '@/ui';

const words = strings.inbox;

const KIND_ICON: Record<NotificationKind, LucideIcon> = {
  lesson_published: BookOpen,
  attachment_added: Paperclip,
  exam_result: ClipboardCheck,
  kid_signed_in: Smartphone,
  kid_added: UserPlus,
  kid_code_made: KeyRound,
  gift_reached: Gift,
  password_changed: ShieldCheck,
  number_changed: ShieldCheck,
  email_changed: ShieldCheck,
  new_device: ShieldCheck,
};

export interface InboxRowProps {
  row: NotificationRow;
  time: string;
  onPress: () => void;
  last: boolean;
}

export function InboxRow({ row, time, onPress, last }: InboxRowProps) {
  const unread = row.read_at === null;
  const label = [
    unread ? words.unreadLabel : null,
    words.kinds[row.kind],
    row.title,
    row.body,
    time,
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <Pressable
      testID={`inbox-row-${row.id}`}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <Icon icon={KIND_ICON[row.kind]} tone={unread ? 'text' : 'textMuted'} size={20} />
      </View>
      <View style={styles.text}>
        <View style={styles.top}>
          <Text variant="caption" tone="textMuted" style={styles.flex}>
            {words.kinds[row.kind]}
          </Text>
          <Text variant="caption" tone="textMuted" tabular>
            {time}
          </Text>
        </View>
        <Text variant="body" style={unread ? styles.unreadTitle : undefined}>
          {row.title}
        </Text>
        <Text variant="body" tone="textMuted" numberOfLines={2}>
          {row.body}
        </Text>
      </View>
      <View style={[styles.dot, unread && styles.dotOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space(3),
    paddingVertical: layout.rowPadding,
    minHeight: layout.tapTarget,
  },
  divider: { borderBottomWidth: layout.hairline, borderBottomColor: colors.line },
  pressed: { opacity: 0.6 },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: space(1) },
  top: { flexDirection: 'row', gap: space(2) },
  flex: { flex: 1 },
  unreadTitle: { fontFamily: fonts.interMedium },
  dot: { width: 8, height: 8, marginTop: space(2), borderRadius: radius.round },
  dotOn: { backgroundColor: colors.sky },
});
