// Before an exam: the time limit, the attempts, the rules and one button.
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Button, Card, Notice, Screen, Text, colors, space } from '@/ui';
import { AttemptGrades } from '../components/AttemptGrades';
import { minutesOf } from '../model/clock';
import { attemptsLeft, isLastAttempt, type IntroAction } from '../model/intro';
import type { ExamIntro } from '../model/types';

const words = strings.assessments.exam;

export interface ExamIntroViewProps {
  intro: ExamIntro;
  action: IntroAction;
  /**
   * No attempt repeats a question (fresh_question_assessments, adr 0115), so each one opens its
   * own solutions (adr 0193).
   */
  fresh: boolean;
  onStart: () => void;
  starting: boolean;
  onSeeResults: (attemptId: string) => void;
  onBack: () => void;
}

export function ExamIntroView({
  intro,
  action,
  fresh,
  onStart,
  starting,
  onSeeResults,
  onBack,
}: ExamIntroViewProps) {
  const minutes = minutesOf(intro.timeLimitS);
  const last = intro.lastClosedAttemptId;
  const rules = [
    ...words.rules,
    fresh || isLastAttempt(intro, action) ? words.solutionsLast : words.solutionsLater,
    ...(fresh ? [words.fresh] : []),
    words.mistakes,
  ];
  const footer =
    action === 'none_left' ? (
      last ? (
        <Button label={words.seeResults} onPress={() => onSeeResults(last)} />
      ) : null
    ) : (
      <Button
        label={action === 'resume' ? words.resume : words.start}
        onPress={onStart}
        loading={starting}
      />
    );
  return (
    <Screen testID="exam-intro" title={intro.title} onBack={onBack} footer={footer}>
      <Card variant="ink">
        <View style={styles.lead}>
          <Arc
            size={88}
            tone="sky"
            onInk
            progress={1}
            accessibilityLabel={words.timer}
            accessibilityValueText={words.timeLimit(minutes)}
          >
            <Text variant="heading" tone="onInk" tabular>
              {minutes}
            </Text>
            <Text variant="caption" tone="onInkMuted">
              {words.minutesShort}
            </Text>
          </Arc>
          <View style={styles.leadText}>
            <Text variant="heading" tone="onInk">
              {words.timeLimit(minutes)}
            </Text>
            <Text variant="body" tone="onInkMuted">
              {action === 'resume'
                ? words.attempts(intro.attemptsUsed - 1, intro.maxAttempts)
                : action === 'start'
                  ? words.attempts(intro.attemptsUsed, intro.maxAttempts)
                  : words.attemptsLeft(0)}
            </Text>
            {action === 'start' ? (
              <Text variant="body" tone="onInkMuted">
                {words.attemptsLeft(attemptsLeft(intro))}
              </Text>
            ) : null}
          </View>
        </View>
      </Card>
      {action === 'resume' ? <Notice message={words.resumeNote} /> : null}
      {action === 'none_left' ? <Notice message={words.noneLeft} /> : null}
      <AttemptGrades grades={intro.grades} onOpen={onSeeResults} />
      {action !== 'none_left' ? (
        <View>
          {rules.map((rule, i) => (
            <View key={i} style={[styles.rule, i < rules.length - 1 && styles.divider]}>
              <Text variant="label" tone="brassText" tabular style={styles.ruleNumber}>
                {i + 1}
              </Text>
              <Text variant="body" style={styles.flex}>
                {rule}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { flexDirection: 'row', alignItems: 'center', gap: space(5) },
  leadText: { flex: 1, gap: space(1) },
  rule: { flexDirection: 'row', gap: space(3), paddingVertical: space(4) },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  ruleNumber: { width: space(5) },
  flex: { flex: 1 },
});
