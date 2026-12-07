// One attachment: what it is, its size and day, the teacher's note, and where it opens.
import {
  ChevronRight,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Link2,
  Trash2,
} from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatDay } from '@/lib/format';
import { strings } from '@/strings';
import { Icon, Text, colors, layout, radius, space } from '@/ui';
import type { ListedAttachment } from '../model/listed';
import { attachmentLook, attachmentTitle, formatSize, type AttachmentLook } from '../model/files';

const GLYPH = { pdf: FileText, image: ImageIcon, link: Link2 } as const;

export interface AttachmentRowProps {
  attachment: ListedAttachment;
  /** Lists that span lessons name the lesson. */
  showLesson: boolean;
  opening: boolean;
  onOpen: (attachment: ListedAttachment) => void;
  /** Given for rows the caller may remove (their own): a remove button beside the row. */
  onRemove?: (attachment: ListedAttachment) => void;
  last: boolean;
}

/** "PDF, 1.2 MB, added 6 Dec", under the lesson's own line when the list spans lessons. */
export function attachmentMeta(a: ListedAttachment, showLesson: boolean): string[] {
  const words = strings.attachments;
  const look: AttachmentLook = attachmentLook(a);
  const size = a.kind === 'file' && a.size_bytes !== null ? formatSize(a.size_bytes) : null;
  const facts = words.meta(words.kind[look], size, formatDay(a.created_at));
  const lesson = showLesson ? a.lesson?.title : undefined;
  return lesson ? [lesson, facts] : [facts];
}

export function AttachmentRow({
  attachment,
  showLesson,
  opening,
  onOpen,
  onRemove,
  last,
}: AttachmentRowProps) {
  const words = strings.attachments;
  const look = attachmentLook(attachment);
  const title = attachmentTitle(attachment);
  const meta = attachmentMeta(attachment, showLesson);
  const note = attachment.note.trim();
  return (
    <View style={[styles.outer, !last && styles.divider]}>
      <Pressable
        onPress={() => onOpen(attachment)}
        disabled={opening}
        accessibilityRole={look === 'link' ? 'link' : 'button'}
        accessibilityLabel={[title, ...meta, note].filter(Boolean).join(', ')}
        accessibilityHint={look === 'link' ? words.hint.link : words.hint.file}
        accessibilityState={{ busy: opening }}
        testID={`attachment-${attachment.id}`}
        style={({ pressed }) => [styles.row, (pressed || opening) && styles.pressed]}
      >
        <View style={styles.mark}>
          <Icon icon={GLYPH[look]} />
        </View>
        <View style={styles.text}>
          <Text variant="bodyLarge" numberOfLines={2}>
            {title}
          </Text>
          {(opening ? [words.opening] : meta).map((line) => (
            <Text key={line} variant="body" tone="textMuted">
              {line}
            </Text>
          ))}
          {note ? (
            <Text variant="body" style={styles.note}>
              {note}
            </Text>
          ) : null}
        </View>
        <View style={styles.trailing}>
          <Icon icon={look === 'link' ? ExternalLink : ChevronRight} tone="textMuted" size={20} />
        </View>
      </Pressable>
      {onRemove ? (
        <Pressable
          onPress={() => onRemove(attachment)}
          accessibilityRole="button"
          accessibilityLabel={words.remove.label(title)}
          testID={`remove-${attachment.id}`}
          hitSlop={space(1)}
          style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
        >
          <Icon icon={Trash2} tone="textMuted" size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  remove: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flex: 1,
    minHeight: 72,
    paddingVertical: layout.rowPadding,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space(4),
  },
  divider: { borderBottomWidth: layout.hairline, borderBottomColor: colors.line },
  pressed: { opacity: 0.6 },
  mark: {
    width: layout.tapTarget,
    height: layout.tapTarget,
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: space(1) },
  note: { marginTop: space(1) },
  trailing: { alignSelf: 'center' },
});
