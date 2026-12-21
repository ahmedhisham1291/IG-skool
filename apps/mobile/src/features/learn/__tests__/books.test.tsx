import { render, screen } from '@testing-library/react-native';
import { lessonsOfSection } from '@ig-skool/shared';
import { LearnView } from '../screens/LearnScreen';
import {
  sampleBooksOutline,
  sampleId,
  sampleLessonRows,
  sampleThreeBooksOutline,
} from '../model/samples';

// W181 (docs/adr/0108): a year that follows two books shows one heading per book, and a lesson of
// both books in a unit of each, with the same progress: one lesson, never a copy.
let mockWindow = { width: 390, height: 844, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => mockWindow,
}));

const noop = () => undefined;

function renderBooks() {
  return render(
    <LearnView
      title="Learn"
      state={{ status: 'ready', data: sampleBooksOutline() }}
      onRetry={noop}
      onOpenLesson={noop}
      onOpenSection={noop}
    />,
  );
}

describe('two books', () => {
  it("puts each book's units under its own heading, in the book's order", () => {
    const outline = sampleBooksOutline();
    expect(outline.books.map((b) => [b.title, b.sections.map((u) => u.title)])).toEqual([
      ['Learner 8', ['Number', 'Algebra', 'Geometry']],
      ['Learner 9', ['Expressions and formulae']],
    ]);
  });

  it('shows a lesson of both books in both, with one progress', () => {
    const outline = sampleBooksOutline();
    const sections = outline.subjects[0]?.sections ?? [];
    const placed = sections.find((s) => s.book === 'Learner 9')?.lessons ?? [];
    expect(placed.map((l) => l.title)).toEqual(['Ratio and proportion', 'Expanding brackets']);
    const home = sections.flatMap((s) => (s.book === 'Learner 8' ? s.lessons : []));
    for (const lesson of placed) expect(home.find((l) => l.id === lesson.id)).toEqual(lesson);
    expect(outline.lessonCount).toBe(sampleLessonRows.length);
  });

  it("orders a unit's own lessons and the placed ones by their place", () => {
    const rows = lessonsOfSection(
      sampleLessonRows,
      [{ lesson_id: sampleId(100), section_id: sampleId(11), position: 0 }],
      sampleId(11),
    );
    expect(rows.map((r) => r.lesson_title)).toEqual([
      'Fractions and decimals',
      'Expressions and terms',
      'Expanding brackets',
      'Factorising',
    ]);
  });

  it.each([
    ['a phone', 390, 844],
    ['an iPad', 1024, 1366],
    ['an Android tablet turned', 1280, 800],
  ])('shows both book headings on %s', async (_, width, height) => {
    mockWindow = { width, height, scale: 2, fontScale: 1 };
    await renderBooks();
    expect(screen.getByRole('header', { name: 'Learner 8' })).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Learner 9' })).toBeTruthy();
    expect(screen.queryByText('Mathematics')).toBeNull();
  });
});

// docs/adr/0118: the test project's shape. Two subjects both titled "Mathematics", Learner 7 in
// Year 7 with an old unit without a book at chapter 1's position, Learner 8 and 9 in Year 8.
describe('three books from two subjects', () => {
  it('lists Learner 7, 8 and 9 once each, and no unit without a book', () => {
    const outline = sampleThreeBooksOutline();
    expect(outline.books.map((b) => [b.title, b.sections.map((s) => s.title)])).toEqual([
      ['Learner 7', ['Integers', 'Expressions, formulae and equations']],
      ['Learner 8', ['Number', 'Algebra', 'Geometry']],
      ['Learner 9', ['Expressions and formulae']],
    ]);
    expect(new Set(outline.books.map((b) => b.key)).size).toBe(3);
  });

  it('never leads the Continue card into a unit without a book', () => {
    const outline = sampleThreeBooksOutline();
    expect(outline.next?.lessonTitle).not.toBe('Fractions, decimals and percentages');
    expect(outline.next?.sectionTitle).toMatch(/^Learner \d · Chapter \d+: /);
  });

  it.each([
    ['a phone', 390, 844],
    ['an iPad', 1024, 1366],
    ['an Android tablet turned', 1280, 800],
  ])('draws three collapsed books and no subject title on %s', async (_, width, height) => {
    mockWindow = { width, height, scale: 2, fontScale: 1 };
    await render(
      <LearnView
        title="Learn"
        state={{ status: 'ready', data: sampleThreeBooksOutline() }}
        onRetry={noop}
        onOpenLesson={noop}
        onOpenSection={noop}
      />,
    );
    for (const book of ['Learner 7', 'Learner 8', 'Learner 9'])
      expect(screen.getAllByRole('header', { name: book })).toHaveLength(1);
    expect(screen.queryByText('Mathematics')).toBeNull();
    expect(screen.queryByText(/Number$/)).toBeNull();
  });
});
