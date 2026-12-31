// Under a quiz question that is not answered yet: the help read so far and the next step of it.
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, MathView, Notice, Text, colors, radius, space } from '@/ui';
import { Lightbulb } from '@/ui/icons';
import type { HelpState } from '../hooks/useHelp';

export interface HelpPanelProps {
  help: HelpState;
  /** Shows the answer and counts the question as wrong; left out for multiple choice. */
  onGiveUp?: () => void;
  disabled: boolean;
}

export function HelpPanel({ help, onGiveUp, disabled }: HelpPanelProps) {
  const words = strings.assessments.help;
  const { step, text, removed } = help;
  const said =
    step === 0
      ? null
      : removed.length > 0
        ? words.removed(removed.length)
        : text
          ? null
          : words.none;
  const next =
    step === 0 || help.more
      ? { label: step === 0 ? words.hint : words.method, onPress: help.onAsk }
      : onGiveUp
        ? { label: words.answer, onPress: onGiveUp }
        : null;
  return (
    <View style={styles.panel} testID="help-panel">
      {text || said ? (
        <View style={styles.card} accessibilityLiveRegion="polite">
          <Text variant="label" tone="brassText">
            {step === 2 ? words.methodTitle : words.hintTitle}
          </Text>
          {text ? <MathView content={text} variant="body" /> : <Text variant="body">{said}</Text>}
        </View>
      ) : null}
      {help.error ? <Notice tone="danger" message={help.error} /> : null}
      {next ? (
        <Button
          label={next.label}
          variant="text"
          icon={Lightbulb}
          onPress={next.onPress}
          loading={help.loading}
          disabled={disabled}
          testID="help-button"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space(2) },
  card: {
    gap: space(2),
    padding: space(4),
    borderRadius: radius.control,
    backgroundColor: colors.formulaSurface,
  },
});
