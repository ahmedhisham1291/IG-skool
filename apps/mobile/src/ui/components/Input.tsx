import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fonts, isDark, layout, maxFontScale, radius, space } from '../theme';
import { Text } from './Text';

export type TextInputRef = ComponentRef<typeof TextInput>;

export interface InputProps extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  label: string;
  /** Help under the field, shown while there is no error. */
  hint?: string;
  /** The message under the field. The field keeps what was typed. */
  error?: string;
  /** A control inside the field, at its end (show password, clear). */
  accessory?: ReactNode;
  /** Something under the field, above the hint (a strength meter). */
  below?: ReactNode;
  ref?: Ref<TextInputRef>;
}

/** A labelled text field: label above, message under, the right keyboard and autofill hints. */
export function Input({
  label,
  hint,
  error,
  accessory,
  below,
  onFocus,
  onBlur,
  editable = true,
  ref,
  ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.text : colors.line;
  const message = error ?? hint;
  return (
    <View style={styles.wrap}>
      <Text variant="label" nativeID={`${label}-label`}>
        {label}
      </Text>
      <View style={[styles.field, { borderColor }, !editable && styles.readOnly]}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          aria-invalid={error ? true : undefined}
          editable={editable}
          placeholderTextColor={colors.textMuted}
          maxFontSizeMultiplier={maxFontScale}
          selectionColor={colors.text}
          keyboardAppearance={isDark ? 'dark' : 'light'}
          style={styles.input}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...rest}
        />
        {accessory}
      </View>
      {below}
      {message ? (
        <Text
          variant="caption"
          tone={error ? 'danger' : 'textMuted'}
          accessibilityLiveRegion={error ? 'polite' : undefined}
          accessibilityRole={error ? 'alert' : undefined}
        >
          {message}
        </Text>
      ) : null}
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
  },
  readOnly: { backgroundColor: colors.paper },
  input: {
    flex: 1,
    alignSelf: 'stretch',
    paddingHorizontal: space(4),
    paddingVertical: space(3),
    fontFamily: fonts.inter,
    fontSize: 17,
    color: colors.text,
  },
});
