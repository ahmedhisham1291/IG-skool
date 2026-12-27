// Question figures on the phone (docs/adr/0135): labels are SVG texts and never a page, the words for
// a screen reader come from the drawn form, and nothing of a figure is kept on the phone or logged.
import { describeFigure, fitFigure, type ClientFigure, type DrawnFigure } from '@ig-skool/shared';
import samples from '@ig-skool/shared/samples/question-figures.json';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { logger } from '@/lib/logger';
import { strings } from '@/strings';
import { Figure } from '@/ui';
import { QuestionBody } from '../components/QuestionBody';
import { SolutionCard } from '../components/SolutionCard';
import { EMPTY_EXAM, examReducer, toSaved } from '../model/exam';
import { SAMPLE_QUESTIONS } from '../screens/samples';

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

it('asks for an update when the figure is newer than the app, and keeps the question', async () => {
  await render(
    <QuestionBody question={{ ...question, figure: { unknown: true } }} number={1} total={2} />,
  );
  expect(screen.getByText(words.update)).toBeTruthy();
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

it('keeps answers on the phone, never a figure', () => {
  const state = examReducer(1)(EMPTY_EXAM, {
    type: 'answer',
    questionId: question.question_id,
    draft: { text: '4' },
  });
  expect(Object.keys(toSaved(state)).sort()).toEqual(['answers', 'flagged', 'index', 'v']);
});
