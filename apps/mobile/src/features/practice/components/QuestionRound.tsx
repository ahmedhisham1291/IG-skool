// Questions asked one by one outside an attempt, each with the way to its lesson: a round of mistakes
// and the daily challenge.
import {
  isAppError,
  type AnswerInput,
  type MarkedAnswer,
  type PracticeQuestion,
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

export interface QuestionRoundProps {
  title: string;
  questions: PracticeQuestion[];
  mark: UseMutationResult<
    { result: MarkedAnswer },
    Error,
    { questionId: string; answer: AnswerInput }
  >;
  /** Said when the server no longer waits for an answer to the question. */
  goneMessage: string;
  onFinish: (right: number) => void;
  onClose: () => void;
  onOpenLesson: (lessonId: string) => void;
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
  return (
    // Each question's picture is renewed through the attempt it was asked in.
    <QuestionImagesProvider
      key={asked.question_id}
      attemptId={asked.attempt_id}
      questions={[asked]}
    >
      <QuizView
        title={props.title}
        source={
          <LessonLink
            title={asked.lesson_title}
            onOpen={() => props.onOpenLesson(asked.lesson_id)}
          />
        }
        help={help}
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
        onFinish={() => props.onFinish(q.right)}
        onClose={props.onClose}
      />
    </QuestionImagesProvider>
  );
}
