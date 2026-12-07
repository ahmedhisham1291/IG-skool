// The fields of the "Add a file" form that are not typed: a choice opened in a sheet, and the
// picked file. They look like the kit's Input: label above, message under.
import { ChevronDown, FileText, Image as ImageIcon, Upload } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Icon, Text, colors, layout, radius, space } from '@/ui';
import { formatSize, pickedType, type PickedFile } from '../model/files';

function Message({ text, error }: { text?: string; error?: string }) {
  const message = error ?? text;
  if (!message) return null;
  return (
    <Text
      variant="caption"
      tone={error ? 'danger' : 'textMuted'}
      accessibilityLiveRegion={error ? 'polite' : undefined}
      accessibilityRole={error ? 'alert' : undefined}
    >
      {message}
    </Text>
  );
}

export interface SelectFieldProps {
  label: string;
  /** The chosen value as words; null shows the placeholder. */
  value: string | null;
  placeholder: string;
  onPress: () => void;
  error?: string;
  testID?: string;
}

/** A field whose value is chosen in a sheet. */
export function SelectField({
  label,
  value,
  placeholder,
  onPress,
  error,
  testID,
}: SelectFieldProps) {
  return (
    <View style={styles.wrap}>
      <Text variant="label">{label}</Text>
      <Pressable
        onPress={onPress}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ?? placeholder}`}
        accessibilityHint={error}
        style={({ pressed }) => [
          styles.field,
          { borderColor: error ? colors.danger : colors.line },
          pressed && styles.pressed,
        ]}
      >
        <Text variant="bodyLarge" tone={value ? 'text' : 'textMuted'} style={styles.value}>
          {value ?? placeholder}
        </Text>
        <Icon icon={ChevronDown} tone="textMuted" size={20} />
      </Pressable>
      <Message error={error} />
    </View>
  );
}

export interface FileFieldProps {
  file: PickedFile | null;
  onPick: () => void;
  error?: string;
}

/** The picked file with "Choose another", or one clear place to choose it. */
export function FileField({ file, onPick, error }: FileFieldProps) {
  const words = strings.attachments.form;
  if (!file) {
    return (
      <View style={styles.wrap}>
        <View style={[styles.drop, error ? styles.dropError : null]}>
          <View style={styles.ring}>
            <Icon icon={Upload} />
          </View>
          <View style={styles.dropText}>
            <Text variant="heading">{words.pickTitle}</Text>
            <Text variant="body" tone="textMuted">
              {words.fileHint}
            </Text>
          </View>
          <Button label={words.pick} variant="secondary" onPress={onPick} testID="pick-file" />
        </View>
        <Message error={error} />
      </View>
    );
  }
  const pdf = pickedType(file) === 'application/pdf';
  const kind = strings.attachments.kind[pdf ? 'pdf' : 'image'];
  return (
    <View style={styles.wrap}>
      <View style={[styles.picked, error ? styles.dropError : null]}>
        <View style={styles.ring}>
          <Icon icon={pdf ? FileText : ImageIcon} />
        </View>
        <View style={styles.dropText}>
          <Text variant="bodyLarge" numberOfLines={2}>
            {file.name}
          </Text>
          <Text variant="body" tone="textMuted">
            {file.size === null ? kind : `${kind} · ${formatSize(file.size)}`}
          </Text>
        </View>
      </View>
      <Message error={error} />
      <Button
        label={words.change}
        variant="text"
        onPress={onPick}
        style={styles.change}
        testID="change-file"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space(2), alignSelf: 'stretch' },
  field: {
    minHeight: layout.inputHeight,
    borderWidth: layout.hairline,
    borderRadius: radius.control,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space(4),
    paddingVertical: space(3),
    gap: space(3),
  },
  value: { flex: 1 },
  pressed: { opacity: 0.6 },
  drop: {
    borderWidth: layout.hairline,
    borderColor: colors.line,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    padding: space(6),
    gap: space(5),
    alignItems: 'flex-start',
  },
  dropError: { borderColor: colors.danger },
  picked: {
    borderWidth: layout.hairline,
    borderColor: colors.line,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    padding: space(5),
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(4),
  },
  ring: {
    width: 48,
    height: 48,
    borderRadius: radius.round,
    borderWidth: layout.hairline,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropText: { flex: 1, gap: space(1), alignSelf: 'stretch' },
  change: { alignSelf: 'flex-start' },
});
