// Screen states of the quiz and exam players for the development gallery, with mock data only.
import { Slot, type GalleryEntry } from '@/ui';
import { strings } from '@/strings';
import { PlayerError, PlayerLoading } from '../components/PlayerStates';
import type { ExamState } from '../model/exam';
import { figureGallery } from './figureGallery';
import { ExamIntroView } from './ExamIntroView';
import { ExamSubmitView } from './ExamScreen';
import { ExamView, type ExamViewProps } from './ExamView';
import { QuizEmptyView, QuizView, type QuizViewProps } from './QuizScreen';
import { HandedInView, ResultsLoading, ResultsView } from './ResultsScreen';
import { ReviewLoading, ReviewView } from './ReviewScreen';
import {
  SAMPLE_INTRO,
  sampleIntroAfter,
  SAMPLE_MARKED,
  SAMPLE_QUESTIONS,
  SAMPLE_REPORT,
  SAMPLE_REPORT_SUMMARY,
  SAMPLE_REVIEW,
  SAMPLE_REVIEW_LOCKED,
  SAMPLE_SUMMARY,
  SAMPLE_METHOD,
} from './samples';

const noop = () => undefined;
const g = 'Quiz and exam';
const q = (i: number) => {
  const question = SAMPLE_QUESTIONS[i];
  if (!question) throw new Error('no sample question');
  return question;
};
const qid = (i: number) => q(i).question_id;
/** A typed question whose answer needs the ± key (W180). */
const bothRoots = {
  ...q(2),
  question_id: '00000000-0000-4000-8000-0000000000b5',
  type: 'exact' as const,
  stem_md: 'Write down both square roots of $25$.',
};

const noHelp: NonNullable<QuizViewProps['help']> = {
  step: 0,
  text: null,
  removed: [],
  used: false,
  more: true,
  loading: false,
  error: null,
  onAsk: noop,
};

const quiz: QuizViewProps = {
  help: noHelp,
  title: 'Circles: quiz',
  question: q(0),
  number: 1,
  total: 4,
  answered: 0,
  draft: undefined,
  result: undefined,
  keyboard: false,
  onSelect: noop,
  onChangeText: noop,
  onKey: noop,
  onKeyboard: noop,
  onCheck: noop,
  checking: false,
  error: null,
  isLast: false,
  onNext: noop,
  onFinish: noop,
  onClose: noop,
};

const examState: ExamState = {
  index: 1,
  answers: { [qid(0)]: { choice: 'b' }, [qid(1)]: { text: '4√(3' } },
  flagged: [qid(2)],
};

const exam: ExamViewProps = {
  title: 'Circles: exam',
  questions: SAMPLE_QUESTIONS,
  state: examState,
  draft: { text: '4√(3' },
  leftMs: 14 * 60_000 + 32_000,
  totalMs: 20 * 60_000,
  keyboard: false,
  sheet: 'none',
  onSheet: noop,
  onKeyboard: noop,
  onSelect: noop,
  onChangeText: noop,
  onKey: noop,
  onToggleFlag: noop,
  onGo: noop,
  onNext: noop,
  onPrevious: noop,
  onSubmit: noop,
  onClose: noop,
};

const intro = { onStart: noop, starting: false, onSeeResults: noop, onBack: noop };
const results = { onReview: noop, onDone: noop, animate: false };

const submit = { refused: false, onRetry: noop, onBack: noop };

export const assessmentsGallery: GalleryEntry[] = [
  {
    id: 'quiz-choice',
    title: 'Quiz, choice made',
    group: g,
    render: () => <QuizView {...quiz} draft={{ choice: 'b' }} />,
  },
  {
    id: 'quiz-help-choice',
    title: 'Quiz, wrong options crossed out',
    group: g,
    render: () => (
      <QuizView
        {...quiz}
        draft={undefined}
        help={{ ...noHelp, step: 1, removed: ['a', 'd'], more: false }}
      />
    ),
  },
  {
    id: 'quiz-help-method',
    title: 'Quiz, the method shown',
    group: g,
    render: () => (
      <QuizView
        {...quiz}
        question={SAMPLE_QUESTIONS[2]!}
        draft={undefined}
        keyboard
        help={{ ...noHelp, step: 2, text: SAMPLE_METHOD, more: false }}
        onGiveUp={noop}
      />
    ),
  },
  {
    id: 'quiz-keypad',
    title: 'Quiz, maths keypad',
    group: g,
    render: () => (
      <QuizView {...quiz} question={q(2)} number={3} answered={2} draft={{ text: '17/12' }} />
    ),
  },
  {
    id: 'quiz-keypad-plus-minus',
    title: 'Quiz, keypad with plus or minus',
    group: g,
    render: () => (
      <QuizView {...quiz} question={bothRoots} number={3} answered={2} draft={{ text: '±5' }} />
    ),
  },
  {
    id: 'quiz-keypad-caret',
    title: 'Quiz, keypad with the caret moved',
    group: g,
    render: () => (
      <QuizView {...quiz} question={q(1)} number={2} draft={{ text: '10×10×3.14', caret: 5 }} />
    ),
  },
  {
    id: 'quiz-keypad-signs',
    title: 'Quiz, keypad signs page',
    group: g,
    render: () => (
      <QuizView
        {...quiz}
        question={bothRoots}
        number={3}
        answered={2}
        keypadPage="signs"
        keypadOpen
        draft={{ text: 'x≥-4' }}
      />
    ),
  },
  {
    id: 'quiz-keyboard',
    title: 'Quiz, letters and units',
    group: g,
    render: () => (
      <QuizView
        {...quiz}
        question={q(1)}
        number={2}
        answered={1}
        keyboard
        draft={{ text: '4√(3)' }}
      />
    ),
  },
  {
    id: 'quiz-correct',
    title: 'Quiz, correct with solution',
    group: g,
    render: () => <QuizView {...quiz} answered={1} result={SAMPLE_MARKED[0]} />,
  },
  {
    id: 'quiz-wrong',
    title: 'Quiz, wrong with solution',
    group: g,
    render: () => (
      <QuizView
        {...quiz}
        question={q(3)}
        number={4}
        answered={4}
        isLast
        result={SAMPLE_MARKED[1]}
      />
    ),
  },
  {
    id: 'quiz-check-failed',
    title: 'Quiz, answer not sent',
    group: g,
    render: () => <QuizView {...quiz} draft={{ choice: 'b' }} error={strings.errors.network} />,
  },
  {
    id: 'quiz-loading',
    title: 'Quiz, loading',
    group: g,
    render: () => <PlayerLoading title={strings.assessments.quiz.title} onClose={noop} />,
  },
  {
    id: 'quiz-offline',
    title: 'Quiz, offline',
    group: g,
    render: () => (
      <PlayerError
        title={strings.assessments.quiz.title}
        onClose={noop}
        message={strings.errors.network}
        offline
        onRetry={noop}
        retrying={false}
      />
    ),
  },
  {
    id: 'quiz-empty',
    title: 'Quiz, no questions',
    group: g,
    render: () => <QuizEmptyView onClose={noop} />,
  },
  {
    id: 'exam-intro',
    title: 'Exam, start, new questions each try',
    group: g,
    render: () => <ExamIntroView {...intro} intro={SAMPLE_INTRO} action="start" fresh />,
  },
  {
    id: 'exam-intro-last-try',
    title: 'Exam, last attempt, same questions',
    group: g,
    render: () => (
      <ExamIntroView {...intro} intro={sampleIntroAfter(3)} action="start" fresh={false} />
    ),
  },
  {
    id: 'exam-intro-none-left',
    title: 'Exam, no attempts left',
    group: g,
    render: () => (
      <ExamIntroView {...intro} intro={sampleIntroAfter(4)} action="none_left" fresh={false} />
    ),
  },
  {
    id: 'exam-question',
    title: 'Exam, keypad answer',
    group: g,
    render: () => <ExamView {...exam} />,
  },
  {
    id: 'exam-last-minute',
    title: 'Exam, last minute',
    group: g,
    render: () => (
      <ExamView
        {...exam}
        state={{ ...examState, index: 3 }}
        draft={{ choice: 'c' }}
        leftMs={42_000}
      />
    ),
  },
  {
    id: 'exam-navigator',
    title: 'Exam, all questions',
    group: g,
    render: () => <ExamView {...exam} sheet="navigator" />,
  },
  {
    id: 'exam-confirm',
    title: 'Exam, submit confirmation',
    group: g,
    render: () => <ExamView {...exam} state={{ ...examState, index: 3 }} sheet="confirm" />,
  },
  {
    id: 'exam-time-up',
    title: 'Exam, time is up',
    group: g,
    render: () => <ExamSubmitView phase="timeUp" error={null} {...submit} />,
  },
  {
    id: 'exam-submit-failed',
    title: 'Exam, send failed',
    group: g,
    render: () => (
      <ExamSubmitView
        phase="failed"
        error={`${strings.errors.network} ${strings.assessments.exam.submitFailed}`}
        {...submit}
      />
    ),
  },
  {
    id: 'exam-submit-refused',
    title: 'Exam, the answers were refused',
    group: g,
    render: () => (
      <ExamSubmitView phase="failed" error={strings.errors.forbidden} {...submit} refused />
    ),
  },
  {
    id: 'results-exam',
    title: 'Results, exam',
    group: g,
    render: () => <ResultsView {...results} title="Circles: exam" summary={SAMPLE_SUMMARY} />,
  },
  {
    id: 'results-quiz-late',
    title: 'Results, late exam',
    group: g,
    render: () => (
      <ResultsView
        {...results}
        title="Circles: exam"
        summary={{ ...SAMPLE_SUMMARY, late: true, percent: 50, score: 3, correct: 2 }}
      />
    ),
  },
  {
    id: 'results-quiz',
    title: 'Results, quiz',
    group: g,
    render: () => (
      <ResultsView
        {...results}
        title="Circles: quiz"
        summary={{ ...SAMPLE_SUMMARY, kind: 'quiz', percent: 100, score: 6, correct: 4 }}
        onTryAgain={noop}
      />
    ),
  },
  {
    id: 'results-quiz-weak',
    title: 'Results, a weak quiz with the way to the lab',
    group: g,
    render: () => (
      <ResultsView
        {...results}
        title="Circles: quiz"
        summary={{ ...SAMPLE_SUMMARY, kind: 'quiz', percent: 50, score: 3, correct: 2 }}
        onTryAgain={noop}
        lab={<Slot name="labAfterQuiz" assessmentId="" sample="ready" />}
      />
    ),
  },
  {
    id: 'handed-in',
    title: 'Handed in, the chapter is closed for now',
    group: g,
    render: () => <HandedInView onDone={noop} />,
  },
  { id: 'results-loading', title: 'Results, loading', group: g, render: () => <ResultsLoading /> },
  {
    id: 'review',
    title: 'Review',
    group: g,
    render: () => (
      <ReviewView
        title="Circles: exam"
        questions={SAMPLE_REVIEW}
        filter="all"
        onFilter={noop}
        onBack={noop}
      />
    ),
  },
  {
    id: 'review-wrong',
    title: 'Review, to learn from',
    group: g,
    render: () => (
      <ReviewView
        title="Circles: exam"
        questions={SAMPLE_REVIEW}
        filter="wrong"
        onFilter={noop}
        onBack={noop}
      />
    ),
  },
  {
    id: 'review-locked',
    title: 'Review, solutions after the last attempt',
    group: g,
    render: () => (
      <ReviewView
        title="Circles: exam"
        questions={SAMPLE_REVIEW_LOCKED}
        filter="all"
        onFilter={noop}
        onBack={noop}
        solutionsOpen={false}
        onTryAgain={noop}
      />
    ),
  },
  {
    id: 'exam-report',
    title: 'Exam report, first page',
    group: g,
    render: () => (
      <ReviewView
        title="Year 8 Final Exam Training 1"
        questions={SAMPLE_REPORT}
        filter="all"
        onFilter={noop}
        onBack={noop}
        onOpenLesson={noop}
        startPage={0}
        report={{
          student: 'Omar',
          date: '2026-12-31T15:00:00Z',
          summary: SAMPLE_REPORT_SUMMARY,
        }}
      />
    ),
  },
  {
    id: 'exam-report-page-3',
    title: 'Exam report, last page',
    group: g,
    render: () => (
      <ReviewView
        title="Year 8 Final Exam Training 1"
        questions={SAMPLE_REPORT}
        filter="all"
        onFilter={noop}
        onBack={noop}
        onOpenLesson={noop}
        startPage={2}
        report={{
          student: 'Omar',
          date: '2026-12-31T15:00:00Z',
          summary: SAMPLE_REPORT_SUMMARY,
        }}
      />
    ),
  },
  {
    id: 'review-loading',
    title: 'Review, loading',
    group: g,
    render: () => <ReviewLoading onBack={noop} />,
  },
  ...figureGallery,
];
