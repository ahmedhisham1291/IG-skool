import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { formatPercent } from '@/lib/format';
import { strings } from '@/strings';
import { LessonRow } from '../components/OutlineRows';
import { findLesson, findSection } from '../model/outline';
import {
  sampleId,
  sampleLesson,
  sampleOutline,
  sampleRecapLesson,
  sampleUnitTestRow,
} from '../model/samples';
import { bookKey } from '@/lib/openParts';
import { LearnView } from '../screens/LearnScreen';
import { LessonView, type LessonViewProps } from '../screens/LessonScreen';
import { SectionView } from '../screens/SectionScreen';

const words = strings.learn;

describe('LearnView', () => {
  it('leads with Continue and opens the lesson or a section', async () => {
    const onOpenLesson = jest.fn();
    const onOpenSection = jest.fn();
    await render(
      <LearnView
        title="Good evening, Omar"
        state={{ status: 'ready', data: sampleOutline() }}
        onRetry={jest.fn()}
        onOpenLesson={onOpenLesson}
        onOpenSection={onOpenSection}
        openParts={{ [bookKey(sampleId(1), 0)]: true }}
      />,
    );
    expect(screen.getByText('Ratio and proportion')).toBeTruthy();
    expect(screen.getByText(words.continue.resumeAt('3:12'))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.continue.resume }));
    expect(onOpenLesson).toHaveBeenCalledWith(sampleId(103));
    await fireEvent.press(
      screen.getByRole('button', {
        name: strings.kit.disclosure.enter('Chapter 2: Algebra, Important'),
      }),
    );
    expect(onOpenSection).toHaveBeenCalledWith(sampleId(11));
  });

  it('says lessons are locked instead of offering Continue', async () => {
    await render(
      <LearnView
        title="Hi"
        state={{ status: 'ready', data: sampleOutline(false) }}
        onRetry={jest.fn()}
        onOpenLesson={jest.fn()}
        onOpenSection={jest.fn()}
      />,
    );
    expect(screen.getByText(words.lockedNotice)).toBeTruthy();
    expect(screen.queryByRole('button', { name: words.continue.resume })).toBeNull();
  });

  it('offers Continue and one plain line when only some lessons are open', async () => {
    const some = sampleOutline(false, undefined, new Set([sampleId(103)]));
    await render(
      <LearnView
        title="Hi"
        state={{ status: 'ready', data: some }}
        onRetry={jest.fn()}
        onOpenLesson={jest.fn()}
        onOpenSection={jest.fn()}
      />,
    );
    expect(screen.getByText(words.lockedSomeNotice)).toBeTruthy();
    expect(screen.queryByText(words.lockedNotice)).toBeNull();
    expect(some.next).not.toBeNull();
  });

  it('offers Retry when offline', async () => {
    const onRetry = jest.fn();
    await render(
      <LearnView
        title="Hi"
        state={{ status: 'error', message: '', offline: true, retrying: false }}
        onRetry={onRetry}
        onOpenLesson={jest.fn()}
        onOpenSection={jest.fn()}
      />,
    );
    expect(screen.getByText(strings.kit.errorState.offlineTitle)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.errorState.retry }));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe('SectionView', () => {
  it('opens open lessons and keeps locked ones shut', async () => {
    const onOpenLesson = jest.fn();
    const open = findSection(sampleOutline(), sampleId(10));
    const view = await render(
      <SectionView
        state={{ status: 'ready', data: open }}
        onBack={jest.fn()}
        onRetry={jest.fn()}
        onOpenLesson={onOpenLesson}
        onOpenUnitTest={jest.fn()}
      />,
    );
    expect(screen.getByText(words.sectionSubtitle(3, 6))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^4\. Ratio and proportion/ }));
    expect(onOpenLesson).toHaveBeenCalledWith(sampleId(103));

    const locked = findSection(sampleOutline(false), sampleId(10));
    await view.rerender(
      <SectionView
        state={{ status: 'ready', data: locked }}
        onBack={jest.fn()}
        onRetry={jest.fn()}
        onOpenLesson={onOpenLesson}
        onOpenUnitTest={jest.fn()}
      />,
    );
    expect(screen.queryByRole('button', { name: /^4\. Ratio/ })).toBeNull();
  });
});

describe('SectionView unit test (W66c)', () => {
  const unit = strings.learn.unitTest;
  const view = (rows: Parameters<typeof sampleUnitTestRow>[0][], open = true) => {
    const onOpenUnitTest = jest.fn();
    const section = findSection(
      sampleOutline(
        open,
        rows.map((r) => sampleUnitTestRow(r)),
      ),
      sampleId(10),
    );
    return {
      onOpenUnitTest,
      element: (
        <SectionView
          state={{ status: 'ready', data: section }}
          onBack={jest.fn()}
          onRetry={jest.fn()}
          onOpenLesson={jest.fn()}
          onOpenUnitTest={onOpenUnitTest}
        />
      ),
    };
  };

  it('keeps the test shut with x of y lessons done while lessons of the unit are left', async () => {
    const { element, onOpenUnitTest } = view([
      {
        attempts_used: 0,
        best_pct: null,
        status: 'not_started',
        lessons_done: 1,
        lessons_total: 3,
        locked: true,
      },
    ]);
    await render(element);
    expect(screen.getByText(unit.heading)).toBeTruthy();
    expect(screen.getByText(unit.lessonsFirst)).toBeTruthy();
    expect(screen.getByText(unit.lessonsDone(1, 3))).toBeTruthy();
    await fireEvent.press(screen.getByTestId(`unit-test-${sampleId(600)}`));
    expect(onOpenUnitTest).not.toHaveBeenCalled();
  });

  it('keeps the best grade in view when a new lesson locks a taken test again', async () => {
    const { element, onOpenUnitTest } = view([
      {
        attempts_used: 1,
        best_pct: 72.5,
        status: 'done',
        lessons_done: 2,
        lessons_total: 3,
        locked: true,
      },
    ]);
    await render(element);
    expect(
      screen.getByText(unit.line([unit.best(formatPercent(72.5)), unit.lessonsDone(2, 3)])),
    ).toBeTruthy();
    expect(screen.getByText(unit.lessonsFirst)).toBeTruthy();
    // The arc is the grade, not the lessons count.
    expect(screen.queryByLabelText(unit.lessonsDone(2, 3))).toBeNull();
    await fireEvent.press(screen.getByTestId(`unit-test-${sampleId(600)}`));
    expect(onOpenUnitTest).not.toHaveBeenCalled();
  });

  it('opens the test once every lesson is done', async () => {
    const { element, onOpenUnitTest } = view([
      { attempts_used: 0, best_pct: null, status: 'not_started' },
    ]);
    await render(element);
    expect(screen.queryByText(unit.lessonsFirst)).toBeNull();
    await fireEvent.press(screen.getByTestId(`unit-test-${sampleId(600)}`));
    expect(onOpenUnitTest).toHaveBeenCalledWith(sampleId(600));
  });

  it('shows the best result and the attempts left once taken', async () => {
    const { element } = view([{ attempts_used: 1, best_pct: 72.5, status: 'done' }]);
    await render(element);
    expect(screen.queryByText(unit.lessonsFirst)).toBeNull();
    expect(screen.getByText(/1 attempt left/)).toBeTruthy();
  });

  it('keeps a locked test shut and says coming soon without a test', async () => {
    const { element, onOpenUnitTest } = view(
      [{ attempts_used: 0, best_pct: null, status: 'not_started' }],
      false,
    );
    const shown = await render(element);
    await fireEvent.press(screen.getByTestId(`unit-test-${sampleId(600)}`));
    expect(onOpenUnitTest).not.toHaveBeenCalled();
    await shown.rerender(view([]).element);
    expect(
      screen.getByLabelText(`${unit.heading}, ${strings.learn.lesson.comingSoon}`),
    ).toBeTruthy();
  });
});

function lessonProps(overrides: Partial<LessonViewProps> = {}): LessonViewProps {
  return {
    state: { status: 'ready', data: sampleLesson },
    stats: findSection(sampleOutline(), sampleId(10))?.lessons[3] ?? null,
    context: 'Number',
    video: <Text>video</Text>,
    tab: 'notes',
    onTab: jest.fn(),
    onBack: jest.fn(),
    onRetry: jest.fn(),
    onStartQuiz: jest.fn(),
    freshQuiz: false,
    onOpenLesson: jest.fn(),
    ...overrides,
  };
}

describe('LessonView', () => {
  it('shows the notes, the steps left and switches parts', async () => {
    const props = lessonProps();
    await render(<LessonView {...props} />);
    expect(screen.getByTestId('lesson-notes')).toBeTruthy();
    expect(screen.getByText(words.completion.video('40%', '90%'))).toBeTruthy();
    expect(screen.getByText(words.completion.quiz)).toBeTruthy();
    expect(screen.queryByRole('tab', { name: 'Exam' })).toBeNull();
    await fireEvent.press(screen.getByRole('tab', { name: words.tabs.mistakes }));
    expect(props.onTab).toHaveBeenCalledWith('mistakes');
  });

  it('starts the quiz through its id', async () => {
    const props = lessonProps({ tab: 'quiz' });
    await render(<LessonView {...props} />);
    await fireEvent.press(screen.getByRole('button', { name: words.quiz.start }));
    expect(props.onStartQuiz).toHaveBeenCalledWith(sampleLesson.quiz?.id);
  });

  it('shows each common mistake as wrong, why and right', async () => {
    await render(<LessonView {...lessonProps({ tab: 'mistakes' })} />);
    expect(screen.getByTestId('lesson-mistakes')).toBeTruthy();
    expect(screen.getByText(words.mistakes.item(1))).toBeTruthy();
    expect(screen.getByText(words.mistakes.wrong)).toBeTruthy();
    expect(screen.getByText(words.mistakes.right)).toBeTruthy();
  });

  it('hides the Common mistakes tab while a lesson has none', async () => {
    await render(
      <LessonView
        {...lessonProps({ state: { status: 'ready', data: { ...sampleLesson, mistakes: [] } } })}
      />,
    );
    expect(screen.queryByRole('tab', { name: words.tabs.mistakes })).toBeNull();
  });

  it('shows a recap item with the lessons it covers, and opens one', async () => {
    const props = lessonProps({ state: { status: 'ready', data: sampleRecapLesson }, stats: null });
    await render(<LessonView {...props} />);
    expect(screen.getByText(words.recap.optional)).toBeTruthy();
    expect(screen.queryByText(words.completion.todoTitle)).toBeNull();
    await fireEvent.press(screen.getByText(sampleRecapLesson.covers[0]!.title));
    expect(props.onOpenLesson).toHaveBeenCalledWith(sampleRecapLesson.covers[0]!.id);
  });

  it('shows the grade once complete, and the Files tab only with its content', async () => {
    const done = { ...sampleLesson, completedAt: '2026-12-01T17:10:00Z' };
    const stats = findSection(sampleOutline(), sampleId(10))?.lessons[0] ?? null;
    const view = await render(
      <LessonView {...lessonProps({ state: { status: 'ready', data: done }, stats })} />,
    );
    expect(screen.getByText(words.completion.doneTitle)).toBeTruthy();
    expect(screen.getByText(words.completion.doneBody('97%'))).toBeTruthy();
    expect(screen.queryByText(words.tabs.files)).toBeNull();
    await view.rerender(
      <LessonView {...lessonProps({ tab: 'files', files: <Text>{words.files.title}</Text> })} />,
    );
    expect(screen.getByText(words.tabs.files)).toBeTruthy();
    expect(screen.getByText(words.files.title)).toBeTruthy();
  });

  it('shows the Lab tab only when the lesson has a lab in this app', async () => {
    const view = await render(<LessonView {...lessonProps()} />);
    expect(screen.queryByRole('tab', { name: words.tabs.lab })).toBeNull();
    await view.rerender(
      <LessonView {...lessonProps({ tab: 'lab', lab: <Text>{strings.labs.panelTitle}</Text> })} />,
    );
    expect(screen.getByRole('tab', { name: words.tabs.lab })).toBeTruthy();
    expect(screen.getByText(strings.labs.panelTitle)).toBeTruthy();
  });

  it('offers a way back when the lesson does not exist', async () => {
    const props = lessonProps({ state: { status: 'ready', data: null } });
    await render(<LessonView {...props} />);
    await fireEvent.press(screen.getByRole('button', { name: words.backToLearn }));
    expect(props.onBack).toHaveBeenCalled();
  });
});

describe('LessonRow', () => {
  it('speaks the watched share by the same rule it shows: 89.6 is not yet 90', async () => {
    const lesson = findLesson(sampleOutline(), sampleId(104))!.lesson;
    const almost = { ...lesson, state: 'in_progress' as const, lastPositionS: 0, watchedPct: 89.6 };
    await render(<LessonRow lesson={almost} index={0} onOpen={jest.fn()} last />);
    const arc = screen.getByRole('progressbar', { name: strings.learn.continue.arc });
    expect(arc.props.accessibilityValue).toMatchObject({ now: 89, text: '89%' });
  });
});
