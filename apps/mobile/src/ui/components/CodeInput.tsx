import { toAsciiDigits } from '@ig-skool/shared';
import { useRef, useState, type Ref } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors, layout, radius, space } from '../theme';
import type { TextInputRef } from './Input';
import { Text } from './Text';

export interface CodeInputProps {
  label: string;
  value: string;
  onChangeText: (code: string) => void;
  /** Called once all digits are in, typed, pasted or picked from the system suggestion. */
  onComplete?: (code: string) => void;
  length?: number;
  /** Cells per group, with a wider gap between groups: 4 shows "1234 5678". */
  groupSize?: number;
  error?: string;
  hint?: string;
  autoFocus?: boolean;
  editable?: boolean;
  ref?: Ref<TextInputRef>;
  testID?: string;
}

/**
 * Keeps the digits only, so a pasted "123 456" or "Your code: 123456" works. Arabic-Indic digits,
 * which an Arabic number pad types, are read as 0-9.
 */
export function cleanCode(raw: string, length: number): string {
  return toAsciiDigits(raw).replace(/\D/g, '').slice(0, length);
}

/**
 * A one-time code: one real field under a row of cells. It accepts paste and the system's
 * code suggestion (iOS from Messages and Mail, Android from SMS).
 */
export function CodeInput({
  label,
  value,
  onChangeText,
  onComplete,
  length = 6,
  groupSize,
  error,
  hint,
  autoFocus,
  editable = true,
  ref,
  testID,
}: CodeInputProps) {
  const inner = useRef<TextInputRef>(null);
  const [focused, setFocused] = useState(false);
  const digits = value.split('');
  const active = Math.min(value.length, length - 1);
  const message = error ?? hint;

  const setRefs = (node: TextInputRef | null) => {
    inner.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as { current: TextInputRef | null }).current = node;
  };

  return (
    <View style={styles.wrap}>
      <Text variant="label">{label}</Text>
      <Pressable
        onPress={() => inner.current?.focus()}
        style={styles.cells}
        accessible={false}
        importantForAccessibility="no"
      >
        {Array.from({ length }, (_, index) => {
          const isActive = focused && index === active;
          return (
            <View
              key={index}
              style={[
                styles.cell,
                { borderColor: error ? colors.danger : isActive ? colors.text : colors.line },
                groupSize && index > 0 && index % groupSize === 0 ? styles.groupStart : null,
              ]}
            >
              {digits[index] ? (
                <Text variant="heading" tabular style={styles.digit}>
                  {digits[index]}
                </Text>
              ) : isActive ? (
                <View style={styles.caret} />
              ) : null}
            </View>
          );
        })}
        <TextInput
          ref={setRefs}
          testID={testID}
          value={value}
          onChangeText={(text) => {
            const next = cleanCode(text, length);
            onChangeText(next);
            if (next.length === length && next !== value) onComplete?.(next);
          }}
          editable={editable}
          autoFocus={autoFocus}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          keyboardType="number-pad"
          inputMode="numeric"
          textContentType="oneTimeCode"
          autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
          maxLength={length + 8}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          aria-invalid={error ? true : undefined}
          caretHidden
          contextMenuHidden={false}
          style={styles.hidden}
        />
      </Pressable>
      {message ? (
        <Text
          variant="caption"
          tone={error ? 'danger' : 'textMuted'}
          accessibilityRole={error ? 'alert' : undefined}
          accessibilityLiveRegion={error ? 'polite' : undefined}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space(2), alignSelf: 'stretch' },
  cells: { flexDirection: 'row', gap: space(2) },
  cell: {
    flex: 1,
    maxWidth: 56,
    minHeight: 60,
    borderRadius: radius.control,
    borderWidth: layout.hairline,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupStart: { marginLeft: space(3) },
  digit: { fontSize: 26, lineHeight: 32 },
  caret: { width: 1.5, height: 26, backgroundColor: colors.text },
  hidden: {
    ...StyleSheet.absoluteFill,
    opacity: 0.011,
    color: 'transparent',
    backgroundColor: 'transparent',
    borderWidth: 0,
    outlineWidth: 0,
    fontSize: 1,
  },
});
