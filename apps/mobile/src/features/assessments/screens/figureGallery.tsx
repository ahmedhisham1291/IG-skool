// Question figures in the gallery: a worked example of each of the 24 kinds in the quiz, as a phone
// gets it, then the other places and states of a figure. The samples are written by a test of the
// shared package from docs/question-figures/examples.json.
import samples from './figureSamples.generated.json';
import { attemptQuestion, clientFigureSchema } from '@ig-skool/shared';
import { FigureAside, FigurePage, type GalleryEntry } from '@/ui';
import type { MarkedAnswer, ReviewQuestion } from '../model/types';
import { ExamTimer } from '../components/ExamTimer';
import { ExamView } from './ExamView';
import { QuizView } from './QuizScreen';
import { ReviewView } from './ReviewScreen';

const noop = () => undefined;
const group = 'Question figures';

const all = samples.map((sample) => ({
  kind: sample.kind,
  question: attemptQuestion.parse(sample.question),
  solution_md: sample.solution_md,
  ...(sample.solution_figure
    ? { solution_figure: clientFigureSchema.parse(sample.solution_figure) }
    : {}),
}));
type Sample = (typeof all)[number];
const of = (kind: string): Sample => {
  const found = all.find((sample) => sample.kind === kind);
  if (!found) throw new Error(`no sample of ${kind}`);
  return found;
};

function quiz(
  { question }: Pick<Sample, 'question'>,
  result?: MarkedAnswer,
  title = 'Figures: quiz',
  total = 8,
) {
  return (
    <QuizView
      title={title}
      question={question}
      number={3}
      total={total}
      answered={2}
      draft={undefined}
      result={result}
      // Without the maths keypad, so that the whole figure is in the picture.
      keyboard
      onSelect={noop}
      onChangeText={noop}
      onKey={noop}
      onKeyboard={noop}
      onCheck={noop}
      checking={false}
      error={null}
      isLast={false}
      onNext={noop}
      onFinish={noop}
      onClose={noop}
    />
  );
}

const marked = ({ question, ...solution }: Sample) => ({
  question_id: question.question_id,
  answer: null,
  is_correct: false,
  feedback: 'no_answer' as const,
  marks_awarded: 0,
  max_marks: question.marks,
  correct_choice: null,
  solution_md: solution.solution_md,
  ...(solution.solution_figure ? { solution_figure: solution.solution_figure } : {}),
});

const reviewed = (sample: Sample): ReviewQuestion => ({
  ...sample.question,
  ...marked(sample),
});

const grid = of('grid');
const lines = of('lines');
const panels = of('panels');

function fullScreen({ question: { figure } }: Sample) {
  if (!figure || 'unknown' in figure) return null;
  return <FigurePage figure={figure} onClose={noop} />;
}

/** The questions on statistics, as the exam of a statistics chapter would ask them. */
const statistics = ['bars', 'frequency', 'line', 'stem', 'pie', 'scatter', 'table', 'panels'];
/** As long as a chapter exam (docs/adr/0188): the samples in turn. */
const examQuestions = Array.from({ length: 24 }, (_, position) => {
  const { question } = of(statistics[position % statistics.length] ?? 'bars');
  return { ...question, position, question_id: `${question.question_id}-${position}` };
});

const storeGallery: GalleryEntry[] = [
  {
    id: 'store-quiz',
    title: 'Store: quiz, a question with its picture',
    group: 'Store pictures',
    render: () =>
      quiz(
        of('bars'),
        {
          ...marked(of('bars')),
          answer: { text: '28' },
          is_correct: true,
          marks_awarded: 1,
          feedback: 'correct',
        },
        'Frequency diagrams: counted data: quiz',
        10,
      ),
  },
  {
    id: 'store-exam',
    title: 'Store: chapter exam, a question with its picture',
    group: 'Store pictures',
    render: () => (
      <ExamView
        title="Chapter 16: Interpreting and discussing results exam"
        questions={examQuestions}
        keypadOpen
        state={{ index: 3, answers: {}, flagged: [] }}
        draft={{ text: '27' }}
        leftMs={31 * 60_000}
        totalMs={45 * 60_000}
        keyboard={false}
        sheet="none"
        onSheet={noop}
        onKeyboard={noop}
        onSelect={noop}
        onChangeText={noop}
        onKey={noop}
        onToggleFlag={noop}
        onGo={noop}
        onNext={noop}
        onPrevious={noop}
        onSubmit={noop}
        onClose={noop}
      />
    ),
  },
];

export const figureGallery: GalleryEntry[] = [
  ...storeGallery,
  ...all.map((sample) => ({
    id: `figure-${sample.kind.replace('_', '-')}`,
    title: `Figure, ${sample.kind.replace('_', ' ')}`,
    group,
    render: () => quiz(sample),
  })),
  {
    id: 'figure-solution',
    title: 'Figure, with the solution',
    group,
    render: () => quiz(grid, marked(grid)),
  },
  {
    id: 'figure-exam',
    title: 'Figure, in the exam',
    group,
    render: () => (
      <ExamView
        title="Figures: exam"
        questions={[lines.question]}
        state={{ index: 0, answers: {}, flagged: [] }}
        draft={undefined}
        leftMs={14 * 60_000}
        totalMs={20 * 60_000}
        keyboard={false}
        sheet="none"
        onSheet={noop}
        onKeyboard={noop}
        onSelect={noop}
        onChangeText={noop}
        onKey={noop}
        onToggleFlag={noop}
        onGo={noop}
        onNext={noop}
        onPrevious={noop}
        onSubmit={noop}
        onClose={noop}
      />
    ),
  },
  {
    id: 'figure-review',
    title: 'Figure, in the review',
    group,
    render: () => (
      <ReviewView
        title="Figures: exam"
        questions={[reviewed(grid)]}
        filter="all"
        onFilter={noop}
        onBack={noop}
      />
    ),
  },
  { id: 'figure-full-screen', title: 'Figure, full screen', group, render: () => fullScreen(grid) },
  {
    id: 'figure-full-screen-exam',
    title: 'Figure, full screen in the exam',
    group,
    render: () => (
      <FigureAside.Provider value={<ExamTimer leftMs={42_000} totalMs={20 * 60_000} />}>
        {fullScreen(grid)}
      </FigureAside.Provider>
    ),
  },
  {
    id: 'figure-full-screen-panels',
    title: 'Figure, panels full screen',
    group,
    render: () => fullScreen(panels),
  },
  {
    id: 'figure-unknown',
    title: 'Figure, too new for the app or switched off',
    group,
    render: () => quiz({ question: { ...grid.question, figure: { unknown: true } } }),
  },
];
