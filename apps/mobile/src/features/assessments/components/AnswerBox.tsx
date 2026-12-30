// The answer to a numeric or exact question, shown as typeset maths while it is typed. With the
// keypad the box only displays; with the system keyboard it is a text field with a preview.
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import {
  Button,
  Input,
  MathView,
  Text,
  colors,
  layout,
  radius,
  space,
  type ColorToken,
} from '@/ui';
import { answerToLatex } from '../model/answerLatex';

export interface AnswerBoxProps {
  text: string;
  /** Where the next key types; the end of the text when not set. */
  caret?: number;
  /** The system keyboard is in use instead of the keypad. */
  keyboard: boolean;
  onChangeText: (text: string) => void;
  onUseKeypad: () => void;
  /** After marking: the box turns success or danger and is locked. */
  verdict?: 'right' | 'wrong';
}

const words = strings.assessments.keypad;

const CARET = `\\,{\\color{${colors.sky}}\\vert}`;

/** The answer as maths, with a thin sky caret where the next key types while it can be edited. */
export function previewContent(text: string, withCaret = false, caret?: number): string {
  if (!text.trim()) return '';
  return `$${withCaret ? answerToLatex(text, CARET, caret) : answerToLatex(text)}$`;
}

export function AnswerBox({
  text,
  caret,
  keyboard,
  onChangeText,
  onUseKeypad,
  verdict,
}: AnswerBoxProps) {
  const border: ColorToken =
    verdict === 'right' ? 'success' : verdict === 'wrong' ? 'danger' : 'text';
  const preview = previewContent(text);
  const display = previewContent(text, !verdict, caret);
  if (keyboard && !verdict) {
    return (
      <View style={styles.keyboard}>
        <Input
          label={words.answer}
          value={text}
          onChangeText={onChangeText}
          placeholder={words.placeholder}
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          maxLength={200}
        />
        {preview ? (
          <View style={styles.previewLine}>
            <Text variant="label" tone="textMuted">
              {words.preview}
            </Text>
            <MathView content={preview} />
          </View>
        ) : null}
        <Button label={words.useKeypad} variant="text" onPress={onUseKeypad} />
      </View>
    );
  }
  return (
    <View
      style={[styles.box, { borderColor: colors[preview || verdict ? border : 'line'] }]}
      accessible
      accessibilityLabel={`${words.answer}: ${text || words.placeholder}`}
      accessibilityLiveRegion="polite"
    >
      <Text variant="label" tone="textMuted">
        {words.answer}
      </Text>
      <View style={styles.value}>
        {display ? (
          <View style={styles.flex}>
            <MathView content={display} />
          </View>
        ) : (
          <>
            <View style={styles.caret} />
            <Text variant="bodyLarge" tone="textMuted">
              {words.placeholder}
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  keyboard: { gap: space(3) },
  previewLine: { gap: space(1) },
  box: {
    minHeight: 84,
    borderWidth: layout.hairline,
    borderRadius: radius.control,
    backgroundColor: colors.surface,
    paddingHorizontal: space(4),
    paddingVertical: space(3),
    gap: space(1),
  },
  value: { flexDirection: 'row', alignItems: 'center', gap: space(0.5), minHeight: 32 },
  flex: { flex: 1 },
  caret: { width: 2, height: 26, backgroundColor: colors.sky, borderRadius: 1 },
});
