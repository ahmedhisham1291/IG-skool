// The parent's view of a child (docs/adr/0112): one collapsible heading per book, closed at first,
// and each unit as "Chapter N: Title" that opens the chapter.
import type { SectionProgressRow } from '@ig-skool/shared';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { SectionRows } from '../components/SectionRows';

const row = (id: string, title: string, position: number, book: string): SectionProgressRow => ({
  kid_id: '00000000-0000-4000-8000-000000000900',
  section_id: id,
  lessons_total: 4,
  lessons_completed: 1,
  completed_pct: 25,
  avg_best_exam_pct: null,
  subject_id: '00000000-0000-4000-8000-000000000001',
  section_title: title,
  section_position: position,
  last_activity_at: null,
  book,
});

const rows = [
  row('00000000-0000-4000-8000-000000000010', 'Integers', 1, 'Learner 8'),
  row('00000000-0000-4000-8000-000000000011', 'Fractions', 108, 'Learner 9'),
];

describe("the parent's view of a child's books", () => {
  it('starts with each book closed, opens one, and names its chapters', async () => {
    const onOpen = jest.fn();
    await render(<SectionRows sections={rows} onOpen={onOpen} />);
    expect(screen.queryByText(strings.learn.chapter(1, 'Integers'))).toBeNull();
    await fireEvent.press(
      screen.getByRole('button', { name: strings.kit.disclosure.expand('Learner 8') }),
    );
    expect(await screen.findByText(strings.learn.chapter(1, 'Integers'))).toBeTruthy();
    await fireEvent.press(screen.getByText(strings.learn.chapter(1, 'Integers')));
    expect(onOpen).toHaveBeenCalledWith('00000000-0000-4000-8000-000000000010');
    expect(screen.queryByText(strings.learn.chapter(8, 'Fractions'))).toBeNull();
  });

  it("gives a chapter its exam's best result, numbered in its own book", async () => {
    const graded = rows.map((r) => ({ ...r, avg_best_exam_pct: 80 }));
    await render(<SectionRows sections={graded} onOpen={jest.fn()} />);
    await fireEvent.press(
      screen.getByRole('button', { name: strings.kit.disclosure.expand('Learner 9') }),
    );
    expect(await screen.findByText('Chapter 8: Fractions')).toBeTruthy();
    expect(screen.getAllByText('Chapter exam 80%').length).toBeGreaterThan(0);
    expect(screen.queryByText('Average 80%')).toBeNull();
  });
});
