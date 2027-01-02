import { isAppError } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { BookOpenCheck } from '@/ui/icons';
import { showError } from '@/lib/errors';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Arc, Button, EmptyState, Notice, Screen, space, type ErrorWords } from '@/ui';
import { AnswerBox } from '../components/AnswerBox';
import { ChoiceList } from '../components/ChoiceList';
import { HelpPanel } from '../components/HelpPanel';
import { KeypadButton } from '../components/KeypadButton';
import { MathKeypad, type KeypadPage } from '../components/MathKeypad';
import { PlayerHeader } from '../components/PlayerHeader';
import { PlayerError, PlayerLoading } from '../components/PlayerStates';
import { QuestionBody } from '../components/QuestionBody';
import { SolutionCard, VerdictLine } from '../components/SolutionCard';
import { leave } from '../hooks/useLeave';
import { useStartAttempt } from '../hooks/useAttempts';
import { QuestionImagesProvider } from '../hooks/useQuestionImages';
import { useHelp, type HelpState } from '../hooks/useHelp';
import { useKeypadOpen } from '../hooks/useKeypadOpen';
import { useQuizPlayer } from '../hooks/useQuizPlayer';
import {
  draftCaret,
  draftChoice,
  draftText,
  isAnswered,
  typedMark,
  usesKeypad,
  type Draft,
} from '../model/answers';
import type { KeypadKey } from '../model/keypad';
import type { AttemptQuestion, MarkedAnswer, StartAttemptResponse } from '../model/types';

const words = strings.assessments.quiz;

export interface QuizViewProps {
  title: string;
  /** The button after the last question; the quiz opens its results. */
  finishLabel?: string;
  /** A line above the question: where it comes from. */
  source?: ReactNode;
  /** Help before the answer; left out, the question offers none. */
  help?: HelpState;
  /** Said after a right answer that needed help (docs/adr/0178). */
  helpedNote?: string;
  onGiveUp?: () => void;
  question: AttemptQuestion;
  number: number;
  total: number;
  answered: number;
  draft: Draft | undefined;
  result: MarkedAnswer | undefined;
  keyboard: boolean;
  /** Fixes the maths keypad open or away (gallery); left out, the kid decides. */
  keypadOpen?: boolean;
  /** The keypad page shown first (the gallery shows the signs page). */
  keypadPage?: KeypadPage;
  onSelect: (choice: string) => void;
  onChangeText: (text: string) => void;
  onKey: (key: KeypadKey) => void;
  onKeyboard: (on: boolean) => void;
  onCheck: () => void;
  checking: boolean;
  error: ErrorWords | null;
  isLast: boolean;
  onNext: () => void;
  onFinish: () => void;
  onClose: () => void;
}

export function QuizView(p: QuizViewProps) {
  const pad = useKeypadOpen(p.keypadOpen);
  const { question, result } = p;
  const keypad = usesKeypad(question);
  /** The maths keypad answers this question: up, or a press away. */
  const padShown = keypad && !result && !p.keyboard;
  const removed = result ? [] : (p.help?.removed ?? []);
  const choice = draftChoice(p.draft);
  // An option crossed out after it was chosen is no choice any more.
  const chosen = choice !== null && removed.includes(choice) ? null : choice;
  const primary = result ? (
    <Button
      label={p.isLast ? (p.finishLabel ?? words.finish) : words.next}
      onPress={p.isLast ? p.onFinish : p.onNext}
    />
  ) : (
    <Button
      label={words.check}
      onPress={p.onCheck}
      loading={p.checking}
      disabled={!isAnswered(p.draft) || (choice !== null && chosen === null)}
    />
  );
  return (
    <Screen
      testID="quiz"
      page={question.question_id}
      typed={typedMark(p.draft)}
      footer={
        <>
          {padShown && pad.open ? (
            <MathKeypad
              onKey={p.onKey}
              onKeyboard={() => p.onKeyboard(true)}
              disabled={p.checking}
              initialPage={p.keypadPage}
            />
          ) : null}
          {padShown ? (
            <View style={styles.nav}>
              <KeypadButton open={pad.open} onToggle={pad.toggle} />
              <View style={styles.flex}>{primary}</View>
            </View>
          ) : (
            primary
          )}
        </>
      }
    >
      <PlayerHeader
        title={p.title}
        onClose={p.onClose}
        trailing={
          <Arc
            size={36}
            progress={p.answered / Math.max(1, p.total)}
            accessibilityLabel={words.title}
            accessibilityValueText={words.answered(p.answered, p.total)}
          />
        }
      />
      {p.source}
      <QuestionBody question={question} number={p.number} total={p.total}>
        {keypad ? (
          <AnswerBox
            text={
              result?.answer && 'text' in result.answer ? result.answer.text : draftText(p.draft)
            }
            caret={draftCaret(p.draft)}
            keyboard={p.keyboard}
            onChangeText={p.onChangeText}
            onUseKeypad={() => p.onKeyboard(false)}
            onOpen={pad.open ? undefined : pad.show}
            verdict={result ? (result.is_correct ? 'right' : 'wrong') : undefined}
          />
        ) : (
          <ChoiceList
            options={question.options ?? []}
            selected={result?.answer && 'choice' in result.answer ? result.answer.choice : chosen}
            removed={removed}
            onSelect={p.onSelect}
            correct={result ? result.correct_choice : undefined}
            disabled={p.checking}
          />
        )}
      </QuestionBody>
      {p.help && !result ? (
        <HelpPanel
          help={p.help}
          onGiveUp={question.type === 'mcq' ? undefined : p.onGiveUp}
          disabled={p.checking}
        />
      ) : null}
      {p.error ? <Notice tone="danger" message={p.error} /> : null}
      {result ? (
        <>
          <VerdictLine
            isCorrect={result.is_correct}
            feedback={result.feedback}
            marksAwarded={result.marks_awarded}
            maxMarks={result.max_marks}
          />
          {result.is_correct && p.help?.used && p.helpedNote ? (
            <Notice message={p.helpedNote} />
          ) : null}
          <SolutionCard solution={result.solution_md} figure={result.solution_figure} />
        </>
      ) : null}
    </Screen>
  );
}

export function QuizEmptyView({ onClose }: { onClose: () => void }) {
  return (
    <Screen testID="quiz-empty">
      <PlayerHeader title={words.title} onClose={onClose} />
      <EmptyState
        icon={BookOpenCheck}
        title={words.empty.title}
        body={words.empty.body}
        actionLabel={strings.assessments.results.done}
        onAction={onClose}
      />
    </Screen>
  );
}

function QuizSession({ data }: { data: StartAttemptResponse }) {
  const q = useQuizPlayer(data);
  const help = useHelp(data.attempt.id, q.question?.question_id);
  if (!q.question) return <QuizEmptyView onClose={leave} />;
  return (
    <QuestionImagesProvider attemptId={data.attempt.id} questions={data.questions}>
      <QuizView
        title={data.attempt.title}
        help={help}
        helpedNote={strings.assessments.help.toMistakes}
        onGiveUp={q.giveUp}
        question={q.question}
        number={q.number}
        total={q.total}
        answered={q.answered}
        draft={q.draft}
        result={q.result}
        keyboard={q.keyboard}
        onSelect={q.onSelect}
        onChangeText={q.onChangeText}
        onKey={q.onKey}
        onKeyboard={q.setKeyboard}
        onCheck={q.check}
        checking={q.checking}
        error={q.error}
        isLast={q.isLast}
        onNext={q.next}
        onFinish={q.finish}
        onClose={leave}
      />
    </QuestionImagesProvider>
  );
}

export function QuizScreen({ assessmentId }: { assessmentId: string }) {
  const start = useStartAttempt(assessmentId);
  if (start.error) {
    if (isAppError(start.error) && start.error.code === 'not_found') {
      return <QuizEmptyView onClose={leave} />;
    }
    return (
      <PlayerError
        title={words.title}
        onClose={leave}
        message={showError(start.error)}
        offline={isAppError(start.error) && start.error.code === 'network'}
        onRetry={() => void start.refetch()}
        retrying={start.isFetching}
      />
    );
  }
  if (!start.data) return <PlayerLoading title={words.title} onClose={leave} />;
  return <QuizSession key={start.data.attempt.id} data={start.data} />;
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', gap: space(2), alignItems: 'center' },
  flex: { flex: 1 },
});
