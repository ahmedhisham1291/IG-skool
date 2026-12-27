// Question figures on the phone (docs/adr/0135): labels are SVG texts and never a page, the words for
// a screen reader come from the drawn form, and nothing of a figure is kept on the phone or logged.
import { describeFigure, fitFigure, type ClientFigure, type DrawnFigure } from '@ig-skool/shared';
import samples from '../screens/figureSamples.generated.json';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { logger } from '@/lib/logger';
import { strings } from '@/strings';
import { Figure, FigurePage } from '@/ui';
import { QuestionBody } from '../components/QuestionBody';
import { ReviewItem } from '../components/ReviewItem';
import { SolutionCard } from '../components/SolutionCard';
import { EMPTY_EXAM, examReducer, toSaved } from '../model/exam';
import { ExamView, type ExamViewProps } from '../screens/ExamView';
import { SAMPLE_QUESTIONS, SAMPLE_REVIEW } from '../screens/samples';

const words = strings.kit.figure;
const figures = samples.map((s) => [s.kind, s.question.figure as unknown as DrawnFigure] as const);
const [, grid] = figures[0]!;
const question = SAMPLE_QUESTIONS[3]!;

it.each(figures)('draws %s as SVG texts, named by its description', async (_kind, figure) => {
  await render(<Figure figure={figure} testID="figure" />);
  const picture = screen.getByTestId('figure');
  expect(picture.props.accessibilityLabel).toBe(describeFigure(figure));
  // Jest's window is 750 wide with the text size at 200%: a tablet column, and the figure follows.
  const labels = fitFigure(figure, 512, 2).panels.flatMap((p) =>
    p.scene.items.flatMap((item) => (item.t === 'text' ? [item.text] : [])),
  );
  const tree = JSON.stringify(screen.toJSON());
  expect(labels.filter((label) => !tree.includes(JSON.stringify(label)))).toEqual([]);
  expect(/WebView|"html"/.test(tree)).toBe(false);
});

it('opens full screen on a tap, enlarges in steps and closes', async () => {
  await render(<Figure figure={grid} testID="figure" />);
  await fireEvent.press(screen.getByTestId('figure'));
  const page = within(screen.getByTestId('figure-full-screen'));
  expect(page.getByLabelText(describeFigure(grid))).toBeTruthy();
  expect(page.getByLabelText(words.zoomOut).props.accessibilityState.disabled).toBe(true);
  for (let i = 0; i < 3; i += 1) await fireEvent.press(page.getByLabelText(words.zoomIn));
  expect(page.getByLabelText(words.zoomIn).props.accessibilityState.disabled).toBe(true);
  await fireEvent.press(page.getByLabelText(strings.kit.close));
  expect(screen.queryByTestId('figure-full-screen')).toBeNull();
});

it('shows a line of words full screen when that drawing fails, with a way back', async () => {
  const seen = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
  const onClose = jest.fn();
  const broken = { v: 1, figure: { kind: 'bricks', rows: null } } as unknown as DrawnFigure;
  await render(<FigurePage figure={broken} onClose={onClose} />);
  expect(screen.getByText(words.failed)).toBeTruthy();
  expect(seen).toHaveBeenCalledWith('figure.draw_failed', { name: 'TypeError' });
  await fireEvent.press(screen.getByLabelText(strings.kit.close));
  expect(onClose).toHaveBeenCalledTimes(1);
  seen.mockRestore();
});

it('keeps the exam timer in view, and running, while a figure is full screen', async () => {
  const noop = () => undefined;
  const exam = (leftMs: number) => {
    const props: ExamViewProps = {
      title: 'Exam',
      questions: [{ ...question, figure: grid }],
      state: EMPTY_EXAM,
      draft: undefined,
      leftMs,
      totalMs: 1_200_000,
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
    return <ExamView {...props} />;
  };
  const { rerender } = await render(exam(840_000));
  await fireEvent.press(screen.getByTestId('question-figure'));
  const timer = () =>
    within(screen.getByTestId('figure-full-screen')).getByLabelText(strings.assessments.exam.timer)
      .props.accessibilityValue.text;
  expect(timer()).toBe(strings.assessments.exam.timerValue('14:00'));
  await rerender(exam(839_000));
  expect(timer()).toBe(strings.assessments.exam.timerValue('13:59'));
});

it('shows markup in a label as the characters it is', async () => {
  const label = '<img src=x onerror=alert(1)>';
  const hostile: DrawnFigure = { v: 1, figure: { kind: 'bricks', rows: [[null], [label, '5']] } };
  await render(<Figure figure={hostile} />);
  const seen: string[] = [];
  const types = new Set<string>();
  type Node = { type: string; props: { content?: string }; children: (Node | string)[] | null };
  const walk = (node: Node | string) => {
    if (typeof node === 'string') return;
    types.add(node.type);
    if (node.props.content) seen.push(node.props.content);
    node.children?.forEach(walk);
  };
  walk(screen.toJSON() as unknown as Node);
  expect(seen).toContain(label);
  expect([...types].filter((type) => !/^(View|RNSVG\w+)$/.test(type))).toEqual([]);
});

it('promises nothing for a figure that is too new or switched off, and keeps the question', async () => {
  await render(
    <QuestionBody question={{ ...question, figure: { unknown: true } }} number={1} total={2} />,
  );
  // An update does not bring back a figure that is switched off (docs/adr/0135).
  expect(
    screen.getByText('This picture cannot be shown right now. Updating the app may help.'),
  ).toBeTruthy();
  expect(screen.getByTestId('question-stem')).toBeTruthy();
});

it('shows a line of words when a figure cannot be drawn, and logs nothing of it', async () => {
  const seen = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
  const broken = { v: 1, figure: { kind: 'bricks', rows: null, note: 'secret label' } };
  await render(<Figure figure={broken as unknown as ClientFigure} />);
  expect(screen.getByText(words.failed)).toBeTruthy();
  expect(seen).toHaveBeenCalledWith('figure.draw_failed', { name: 'TypeError' });
  expect(JSON.stringify(seen.mock.calls)).not.toContain('secret label');
  seen.mockRestore();
});

it('shows no figure where there is none, as every question while the switch is off', async () => {
  await render(
    <>
      <QuestionBody question={question} number={1} total={2} />
      <SolutionCard solution="Because." />
    </>,
  );
  expect(screen.queryByTestId('question-figure')).toBeNull();
  expect(screen.queryByTestId('solution-figure')).toBeNull();
});

it('shows the figure of a solution inside its card', async () => {
  await render(<SolutionCard solution="Because." figure={grid} />);
  expect(screen.getByTestId('solution-figure')).toBeTruthy();
});

it('shows the figure of a solution that has no words, in the review too', async () => {
  const [reviewed] = SAMPLE_REVIEW;
  if (!reviewed) throw new Error('no sample');
  const { solution_md: _words, ...silent } = reviewed;
  await render(
    <ReviewItem question={{ ...silent, solution_figure: grid }} number={1} total={1} last />,
  );
  expect(screen.getByTestId('solution-figure')).toBeTruthy();
});

it('keeps answers on the phone, never a figure', () => {
  const state = examReducer(1)(EMPTY_EXAM, {
    type: 'answer',
    questionId: question.question_id,
    draft: { text: '4' },
  });
  expect(Object.keys(toSaved(state)).sort()).toEqual(['answers', 'flagged', 'index', 'v']);
});
