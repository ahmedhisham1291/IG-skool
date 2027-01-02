import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { LearnView } from '../screens/LearnScreen';
import { examBooks } from '../model/examPlan';
import { sampleId, sampleTrainingOutline } from '../model/samples';

// W510 (docs/adr/0183): the training exams are a book of their own with nothing to finish first, and
// the chapters and lessons that such tests ask about most carry a mark.
const noop = () => undefined;

async function show(open: Record<string, true>, onOpenUnitTest = jest.fn()) {
  await render(
    <LearnView
      title="Learn"
      state={{ status: 'ready', data: sampleTrainingOutline() }}
      onRetry={noop}
      onOpenLesson={noop}
      onOpenSection={noop}
      onOpenUnitTest={onOpenUnitTest}
      openParts={open}
    />,
  );
  return onOpenUnitTest;
}

describe('the training exams', () => {
  it('stand apart from the books of lessons', () => {
    const outline = sampleTrainingOutline();
    expect(outline.books.map((b) => b.title)).toEqual(['Level 9']);
    expect(outline.training?.sections).toHaveLength(3);
    expect(examBooks(outline)).toEqual(['Level 9']);
  });

  it('open with no lesson done, and not without access to the content', () => {
    const states = (open: boolean) =>
      sampleTrainingOutline(open).training?.sections.map((s) => s.unitTest?.state);
    expect(states(true)).toEqual(['done', 'not_started', 'not_started']);
    expect(states(false)).toEqual(['locked', 'locked', 'locked']);
  });

  it('are listed with what is done, and each opens its exam', async () => {
    const onOpen = await show({ [sampleTrainingOutline().training!.key]: true });
    expect(screen.getByText(strings.learn.training.done(1, 3))).toBeTruthy();
    await fireEvent.press(screen.getByTestId(`unit-test-${sampleId(653)}`));
    expect(onOpen).toHaveBeenCalledWith(sampleId(653));
  });
});

describe('important chapters and lessons', () => {
  it('are marked, the others are not', () => {
    const sections = sampleTrainingOutline().books[0]!.sections;
    expect(sections.map((s) => s.important)).toEqual([true, false]);
    expect(sections[0]!.lessons.map((l) => [l.title, l.important])).toEqual([
      ['Simultaneous equations', true],
      ['Constructing and solving equations', false],
    ]);
  });

  it('say so on the screen and to a screen reader', async () => {
    const outline = sampleTrainingOutline();
    await show({ [outline.books[0]!.key]: true, [`c:${sampleId(41)}`]: true });
    expect(screen.getAllByText(strings.learn.important)).toHaveLength(2);
    expect(screen.getByTestId(`lesson-${sampleId(410)}`).props.accessibilityLabel).toContain(
      strings.learn.important,
    );
  });
});
