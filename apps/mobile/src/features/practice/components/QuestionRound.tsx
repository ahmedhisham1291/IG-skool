// Questions asked one by one outside an attempt: a round of mistakes and the daily challenge, each
// question with help and the way to its lesson, and the placement test, which has neither.
import {
  isAppError,
  type AnswerInput,
  type MarkedAnswer,
  type AttemptQuestion,
} from '@ig-skool/shared';
import type { UseMutationResult } from '@tanstack/react-query';
import {
  QuestionImagesProvider,
  QuizView,
  useHelp,
  useQuestionRound,
} from '@/features/assessments';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { LessonLink } from './LessonLink';

/** A question, and where it was first asked: only then it has help and a lesson to open. */
export type RoundQuestion = AttemptQuestion & {
  lesson_id: string;
  lesson_title: string;
  attempt_id?: string;
  lesson_open?: boolean;
};

export interface QuestionRoundProps {
  title: string;
  questions: RoundQuestion[];
  mark: UseMutationResult<
    { result: MarkedAnswer },
    Error,
    { questionId: string; answer: AnswerInput }
  >;
  /** Said when the server no longer waits for an answer to the question. */
  goneMessage: string;
  /** Said after a right answer that needed help. */
  helpedNote?: string;
  /** `helped`: how many of the right ones needed help. */
  onFinish: (right: number, helped: number) => void;
  onClose: () => void;
  /** Left out in a test. */
  onOpenLesson?: (lessonId: string) => void;
}

export function QuestionRound(props: QuestionRoundProps) {
  const q = useQuestionRound(props.questions, [], props.mark, (error) =>
    isAppError(error) && error.code === 'not_found'
      ? showError(error, { message: props.goneMessage })
      : showError(error),
  );
  const asked = props.questions[q.number - 1];
  const help = useHelp(asked?.attempt_id ?? '', asked?.question_id);
  if (!q.question || !asked) return null;
  const { onOpenLesson } = props;
  const view = (
    <QuizView
      title={props.title}
      source={
        onOpenLesson ? (
          <LessonLink
            title={asked.lesson_title}
            onOpen={asked.lesson_open === false ? undefined : () => onOpenLesson(asked.lesson_id)}
          />
        ) : undefined
      }
      help={asked.attempt_id ? help : undefined}
      helpedNote={props.helpedNote}
      onGiveUp={q.giveUp}
      finishLabel={strings.practice.finish}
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
      onFinish={() => props.onFinish(q.right.length, q.right.filter(help.usedFor).length)}
      onClose={props.onClose}
    />
  );
  if (!asked.attempt_id) return view;
  return (
    // Each question's picture is renewed through the attempt it was asked in.
    <QuestionImagesProvider
      key={asked.question_id}
      attemptId={asked.attempt_id}
      questions={[asked]}
    >
      {view}
    </QuestionImagesProvider>
  );
}
