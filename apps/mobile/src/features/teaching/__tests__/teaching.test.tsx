import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { learnSamples, type OutlineLesson } from '@/features/learn';
import { strings } from '@/strings';
import {
  average,
  buildClassDetail,
  buildClassList,
  isActive,
  kidName,
  lessonItems,
} from '../model/classes';
import { kidLessonLine, kidSections } from '../model/kid';
import {
  NOW,
  sampleAttempts,
  sampleClassDetail,
  sampleClassList,
  sampleId,
  sampleKidRows,
  sampleLessonRows,
} from '../model/samples';
import { ClassView, type ClassViewProps } from '../screens/ClassScreen';
import { ClassesView } from '../screens/ClassesScreen';
import { KidView, type KidViewProps } from '../screens/KidScreen';

const words = strings.teaching;

describe('class numbers', () => {
  it('averages only what is known', () => {
    expect(average([80, null, 60])).toBe(70);
    expect(average([null])).toBeNull();
  });

  it('counts a kid active for seven days', () => {
    expect(isActive('2026-12-01T12:00:00Z', NOW)).toBe(true);
    expect(isActive('2026-11-30T11:59:00Z', NOW)).toBe(false);
    expect(isActive(null, NOW)).toBe(false);
  });

  it('names a kid by first name, else username', () => {
    expect(kidName({ display_name: ' Omar ', username: 'omar.k' })).toBe('Omar');
    expect(kidName({ display_name: null, username: 'omar.k' })).toBe('omar.k');
  });

  it('sums each class, and counts a kid in two classes once', () => {
    const list = sampleClassList();
    expect(list.classes.map((c) => c.name)).toEqual([
      'Year 10 Blue',
      'Year 10 Green',
      'Year 11 Gold',
    ]);
    const [blue, green, gold] = list.classes;
    expect(blue).toMatchObject({ kids: 4, active: 2 });
    expect(blue?.gradePct).toBeCloseTo((86 + 91 + 64) / 3);
    expect(green).toMatchObject({ kids: 0, gradePct: null, donePct: null, active: 0 });
    expect(gold?.kids).toBe(3);
    expect(list.summary.kids).toBe(6);
  });

  it('ignores members of classes the teacher does not teach', () => {
    const list = buildClassList(
      [{ id: sampleId(300), name: 'A' }],
      [
        { class_id: sampleId(300), kid_id: sampleId(900) },
        { class_id: sampleId(399), kid_id: sampleId(901) },
      ],
      sampleKidRows,
      NOW,
    );
    expect(list.summary.kids).toBe(1);
  });

  it('orders lessons by course and counts kids who completed them', () => {
    const detail = sampleClassDetail();
    expect(detail.kids.map((k) => k.name)).toEqual(['Karim', 'Laila', 'Omar', 'Youssef']);
    expect(detail.lessons[0]).toMatchObject({ title: 'Fractions and decimals', kids: 4 });
    expect(detail.lessons.map((l) => l.title).at(-1)).toBe('Expressions and terms');
    expect(lessonItems([])).toEqual([]);
  });

  it('grades a lesson by its kids’ best quizzes: a one-topic lesson has no exam', () => {
    const [first, second] = sampleKidRows;
    const row = sampleLessonRows(sampleKidRows)[0];
    if (!first || !second || !row) throw new Error('samples');
    const rows = [
      { ...row, kid_id: first.kid_id, best_quiz_pct: 80, best_exam_pct: null },
      { ...row, kid_id: second.kid_id, best_quiz_pct: 60, best_exam_pct: null },
    ];
    expect(lessonItems(rows)[0]?.gradePct).toBe(70);
  });

  it('leaves recap items out of the lessons, as the counts do (docs/adr/0112)', () => {
    const rows = sampleLessonRows(sampleKidRows);
    const recaps = sampleKidRows.map((kid) => ({
      ...(rows[0] as (typeof rows)[number]),
      kid_id: kid.kid_id,
      lesson_id: sampleId(990),
      lesson_title: 'Recap: Number',
      status: 'not_started' as const,
      kind: 'recap' as const,
    }));
    expect(lessonItems([...rows, ...recaps])).toEqual(lessonItems(rows));
  });
});

describe('a kid’s sections', () => {
  it('lists counted lessons only, so each section agrees with its "X of Y" (adr 0112)', () => {
    const outline = learnSamples.sampleChapterOutline();
    const all = outline.subjects.flatMap((s) => s.sections).flatMap((s) => s.lessons);
    expect(all.some((l) => l.kind === 'recap')).toBe(true);
    const shown = kidSections(outline);
    expect(shown.flatMap((s) => s.lessons).map((l) => l.title)).not.toContain('Recap: Number');
    for (const section of shown) expect(section.lessons.length).toBe(section.lessonsTotal);
  });
});

describe('a kid’s lesson line', () => {
  const base = learnSamples.sampleOutline().subjects[0]?.sections[0]?.lessons[0] as OutlineLesson;

  it('says done, how much video, or not started, with the best quiz', () => {
    expect(kidLessonLine({ ...base, completedAt: '2026-12-01', bestQuizPct: 83 })).toBe(
      'Done, quiz 83%',
    );
    expect(kidLessonLine({ ...base, completedAt: null, watchedPct: 40, bestQuizPct: null })).toBe(
      'Video 40% watched',
    );
    expect(kidLessonLine({ ...base, completedAt: null, watchedPct: 0, bestQuizPct: null })).toBe(
      'Not started',
    );
  });
});

describe('ClassesView', () => {
  it('leads with the summary and opens a class', async () => {
    const onOpen = jest.fn();
    await render(
      <ClassesView
        title="Good morning, Sara"
        state={{ status: 'ready', data: sampleClassList() }}
        onRetry={jest.fn()}
        onOpen={onOpen}
      />,
    );
    expect(screen.getByText(words.summary.of(4, 6))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /^Year 11 Gold/ }));
    expect(onOpen).toHaveBeenCalledWith(sampleId(301));
  });

  it('says when teacher mode is off', async () => {
    await render(<ClassesView title="Hi" state={null} onRetry={jest.fn()} onOpen={jest.fn()} />);
    expect(screen.getByText(words.classes.off.title)).toBeTruthy();
  });
});

function classProps(overrides: Partial<ClassViewProps> = {}): ClassViewProps {
  return {
    state: { status: 'ready', data: sampleClassDetail() },
    tab: 'kids',
    onTab: jest.fn(),
    onBack: jest.fn(),
    onRetry: jest.fn(),
    onOpenKid: jest.fn(),
    ...overrides,
  };
}

describe('ClassView', () => {
  it('opens a kid, and hides Files while attachments are off', async () => {
    const p = classProps();
    await render(<ClassView {...p} />);
    expect(screen.queryByRole('tab', { name: words.class.tabs.files })).toBeNull();
    expect(screen.queryByText(words.class.addFile)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: /^Omar/ }));
    expect(p.onOpenKid).toHaveBeenCalledWith(sampleId(900));
  });

  it('shows the lessons and the files with their action', async () => {
    const p = classProps({ tab: 'lessons', files: <Text>files here</Text>, onAddFile: jest.fn() });
    const view = await render(<ClassView {...p} />);
    expect(screen.getByText('Percentages')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.class.addFile }));
    expect(p.onAddFile).toHaveBeenCalled();
    await view.rerender(<ClassView {...p} tab="files" />);
    expect(screen.getByText('files here')).toBeTruthy();
  });

  it('offers a way back from a class it may not see', async () => {
    const p = classProps({ state: { status: 'ready', data: null } });
    await render(<ClassView {...p} />);
    await fireEvent.press(screen.getByRole('button', { name: words.class.back }));
    expect(p.onBack).toHaveBeenCalled();
  });
});

function kidProps(overrides: Partial<KidViewProps> = {}): KidViewProps {
  return {
    profile: {
      status: 'ready',
      data: { id: sampleId(900), username: 'omar.k', display_name: 'Omar' },
    },
    outline: { status: 'ready', data: learnSamples.sampleOutline() },
    history: { status: 'ready', data: sampleAttempts },
    hasMore: false,
    loadingMore: false,
    onMore: jest.fn(),
    tab: 'lessons',
    onTab: jest.fn(),
    onOpenAttempt: jest.fn(),
    onBack: jest.fn(),
    onRetry: jest.fn(),
    ...overrides,
  };
}

describe('KidView', () => {
  it('shows the kid’s grade and lessons by section', async () => {
    await render(<KidView {...kidProps()} />);
    expect(screen.getByText('Omar')).toBeTruthy();
    expect(screen.getByText('86')).toBeTruthy();
    expect(screen.getByText('Learner 8 · Chapter 1: Number')).toBeTruthy();
    expect(screen.getByText('Fractions and decimals')).toBeTruthy();
  });

  it('does not list a recap item as a lesson not started (docs/adr/0112)', async () => {
    await render(
      <KidView
        {...kidProps({ outline: { status: 'ready', data: learnSamples.sampleChapterOutline() } })}
      />,
    );
    expect(screen.getByText('Fractions and decimals')).toBeTruthy();
    expect(screen.queryByText('Recap: Number')).toBeNull();
  });

  it('gives each lesson its grade, the best quiz (docs/adr/0112)', async () => {
    await render(<KidView {...kidProps()} />);
    // Fractions and decimals: best quiz 97%, while the sample's lesson exam figure says 92%.
    expect(screen.getByText('97%')).toBeTruthy();
    expect(screen.queryByText('92%')).toBeNull();
  });

  it('opens the review of closed attempts only', async () => {
    const p = kidProps({ tab: 'attempts' });
    await render(<KidView {...p} />);
    await fireEvent.press(screen.getByRole('button', { name: /^Standard form/ }));
    expect(p.onOpenAttempt).toHaveBeenCalledWith(sampleId(702));
    expect(screen.queryByRole('button', { name: /^Ratio and proportion/ })).toBeNull();
  });

  it('shows not found for someone the teacher does not teach', async () => {
    await render(<KidView {...kidProps({ profile: { status: 'ready', data: null } })} />);
    expect(screen.getByText(words.kid.notFound.title)).toBeTruthy();
  });
});

// A coming-soon lesson (docs/adr/0117) has nothing to complete yet: the server's "X of Y" leaves it
// out, so the teacher's lists leave it out too, and each list counts as many lessons as it shows.
describe('coming-soon lessons on the teacher’s screens', () => {
  const soonTitle = 'Ratio and proportion';
  function soonClass() {
    const kids = sampleKidRows.slice(0, 3).map((k) => ({
      ...k,
      lessons_total: 4,
      lessons_completed: Math.min(k.lessons_completed, 4),
    }));
    const rows = sampleLessonRows(kids).map((r) =>
      r.lesson_title === soonTitle
        ? { ...r, kind: 'lesson' as const, completable: false, status: 'not_started' as const }
        : { ...r, kind: 'lesson' as const, completable: true },
    );
    return buildClassDetail({ id: sampleId(300), name: 'Year 10 Blue' }, kids, rows, NOW);
  }

  it('the class lists only the lessons its kids’ "X of Y" counts', () => {
    const detail = soonClass();
    expect(detail.lessons.map((l) => l.title)).not.toContain(soonTitle);
    for (const kid of detail.kids) expect(detail.lessons).toHaveLength(kid.total);
  });

  it('the class screen does not show a coming-soon lesson', async () => {
    await render(
      <ClassView
        {...classProps({ tab: 'lessons', state: { status: 'ready', data: soonClass() } })}
      />,
    );
    expect(screen.getByText('Percentages')).toBeTruthy();
    expect(screen.queryByText(soonTitle)).toBeNull();
  });

  it('a kid’s chapters list only the lessons their "X of Y" counts', () => {
    const outline = learnSamples.sampleSoonOutline();
    const soon = outline.subjects
      .flatMap((s) => s.sections)
      .flatMap((s) => s.lessons)
      .filter((l) => l.comingSoon);
    expect(soon.length).toBeGreaterThan(0);
    const shown = kidSections(outline);
    const ids = shown.flatMap((s) => s.lessons).map((l) => l.id);
    for (const l of soon) expect(ids).not.toContain(l.id);
    for (const section of shown) expect(section.lessons.length).toBe(section.lessonsTotal);
  });

  it('the kid screen does not show a coming-soon lesson', async () => {
    const outline = learnSamples.sampleSoonOutline();
    const lessons = outline.subjects.flatMap((s) => s.sections).flatMap((s) => s.lessons);
    await render(<KidView {...kidProps({ outline: { status: 'ready', data: outline } })} />);
    for (const l of lessons.filter((x) => !x.comingSoon))
      expect(screen.getByText(l.title)).toBeTruthy();
    for (const l of lessons.filter((x) => x.comingSoon))
      expect(screen.queryByText(l.title)).toBeNull();
  });
});
