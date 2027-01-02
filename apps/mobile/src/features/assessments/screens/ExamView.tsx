// An exam in progress: the timer, one question, the keypad, and the way between questions.
import { ChevronLeft, Flag, LayoutGrid } from '@/ui/icons';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, FigureAside, Screen, Sheet, Text, space } from '@/ui';
import { AnswerBox } from '../components/AnswerBox';
import { ChoiceList } from '../components/ChoiceList';
import { ExamTimer } from '../components/ExamTimer';
import { KeypadButton } from '../components/KeypadButton';
import { MathKeypad } from '../components/MathKeypad';
import { PlayerHeader } from '../components/PlayerHeader';
import { QuestionBody } from '../components/QuestionBody';
import { QuestionNavigator } from '../components/QuestionNavigator';
import { SquareButton } from '../components/SquareButton';
import { useKeypadOpen } from '../hooks/useKeypadOpen';
import {
  draftCaret,
  draftChoice,
  draftText,
  typedMark,
  usesKeypad,
  type Draft,
} from '../model/answers';
import { examSummary, navigatorItems, type ExamState } from '../model/exam';
import type { KeypadKey } from '../model/keypad';
import type { AttemptQuestion } from '../model/types';
import type { ExamSheet } from '../hooks/useExamPlayer';

const words = strings.assessments.exam;

export interface ExamViewProps {
  title: string;
  questions: AttemptQuestion[];
  state: ExamState;
  draft: Draft | undefined;
  leftMs: number;
  totalMs: number;
  keyboard: boolean;
  /** Fixes the maths keypad open or away (gallery); left out, the kid decides. */
  keypadOpen?: boolean;
  sheet: ExamSheet;
  onSheet: (sheet: ExamSheet) => void;
  onKeyboard: (on: boolean) => void;
  onSelect: (choice: string) => void;
  onChangeText: (text: string) => void;
  onKey: (key: KeypadKey) => void;
  onToggleFlag: () => void;
  onGo: (index: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onSubmit: () => void;
  onClose: () => void;
}

export function ExamView(p: ExamViewProps) {
  const pad = useKeypadOpen(p.keypadOpen);
  const question = p.questions[p.state.index];
  if (!question) return null;
  const total = p.questions.length;
  const isLast = p.state.index >= total - 1;
  const flagged = p.state.flagged.includes(question.question_id);
  const keypad = usesKeypad(question);
  const summary = examSummary(p.questions, p.state);
  const timer = <ExamTimer leftMs={p.leftMs} totalMs={p.totalMs} />;
  return (
    <Screen
      testID="exam"
      page={question.question_id}
      typed={typedMark(p.draft)}
      footer={
        <>
          {keypad && !p.keyboard && pad.open ? (
            <MathKeypad onKey={p.onKey} onKeyboard={() => p.onKeyboard(true)} />
          ) : null}
          <View style={styles.nav}>
            <SquareButton
              icon={ChevronLeft}
              label={words.previous}
              onPress={p.onPrevious}
              disabled={p.state.index === 0}
            />
            <SquareButton
              icon={LayoutGrid}
              label={words.openNavigator}
              onPress={() => p.onSheet('navigator')}
            />
            {keypad && !p.keyboard ? <KeypadButton open={pad.open} onToggle={pad.toggle} /> : null}
            <View style={styles.flex}>
              <Button
                label={isLast ? words.reviewSubmit : words.next}
                onPress={isLast ? () => p.onSheet('confirm') : p.onNext}
              />
            </View>
          </View>
        </>
      }
    >
      <PlayerHeader title={p.title} onClose={p.onClose} trailing={timer} />
      {/* The time stays in view while the question's figure is full screen. */}
      <FigureAside.Provider value={timer}>
        <QuestionBody
          question={question}
          number={p.state.index + 1}
          total={total}
          aside={
            <SquareButton
              icon={Flag}
              label={flagged ? words.unflag : words.flag}
              onPress={p.onToggleFlag}
              active={flagged}
            />
          }
        >
          {keypad ? (
            <AnswerBox
              text={draftText(p.draft)}
              caret={draftCaret(p.draft)}
              keyboard={p.keyboard}
              onChangeText={p.onChangeText}
              onUseKeypad={() => p.onKeyboard(false)}
              onOpen={pad.open ? undefined : pad.show}
            />
          ) : (
            <ChoiceList
              options={question.options ?? []}
              selected={draftChoice(p.draft)}
              onSelect={p.onSelect}
            />
          )}
        </QuestionBody>
      </FigureAside.Provider>
      <Sheet
        visible={p.sheet === 'navigator'}
        onClose={() => p.onSheet('none')}
        title={words.questions}
        description={strings.assessments.quiz.answered(summary.answered, summary.total)}
      >
        <QuestionNavigator items={navigatorItems(p.questions, p.state)} onGo={p.onGo} />
        <Button label={words.submit} variant="secondary" onPress={() => p.onSheet('confirm')} />
      </Sheet>
      <Sheet
        visible={p.sheet === 'confirm'}
        onClose={() => p.onSheet('none')}
        title={words.confirmTitle}
        description={words.confirmBody(summary.answered, summary.total)}
      >
        {summary.unanswered > 0 || summary.flagged > 0 ? (
          <View style={styles.warnings}>
            {summary.unanswered > 0 ? (
              <Text variant="body" tone="danger">
                {words.confirmUnanswered(summary.unanswered)}
              </Text>
            ) : null}
            {summary.flagged > 0 ? (
              <Text variant="body" tone="brassText">
                {words.confirmFlagged(summary.flagged)}
              </Text>
            ) : null}
          </View>
        ) : null}
        <View style={styles.actions}>
          <Button label={words.submit} onPress={p.onSubmit} />
          <Button label={words.keepWorking} variant="secondary" onPress={() => p.onSheet('none')} />
        </View>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', gap: space(2), alignItems: 'center' },
  flex: { flex: 1 },
  warnings: { gap: space(1) },
  actions: { gap: space(3) },
});
